import json

from pyspark.sql import functions as F

from pipeline import transform


def ev(eid, etype, data, at="2026-03-10T10:00:00.000Z"):
    return json.dumps({"event_id": eid, "type": etype, "occurred_at": at, "version": 1, "data": data})


def apt(aid, city="Prishtina", hood="Dardania", price=400, bedrooms=2, type_="apartment", area=80, status="approved"):
    return dict(apartment_id=aid, owner_id=2, city=city, neighborhood=hood, price_monthly=price, bedrooms=bedrooms, type=type_, area_m2=area, status=status)


def res(rid, aid, city="Prishtina", hood="Dardania", nights=60, total=800, status="pending"):
    return dict(reservation_id=rid, apartment_id=aid, renter_id=8, city=city, neighborhood=hood, start_date="2026-05-01", end_date="2026-06-30", nights=nights, total_price=total, status=status)


def raw(spark, lines):
    # Built inside the JVM (no Python workers needed) - one row per raw Kafka message value
    return spark.range(1).select(F.explode(F.array(*[F.lit(l) for l in lines])).alias("value"))


def validated(spark, lines):
    return {r["raw_value"]: r for r in transform.validate_events(transform.parse_events(raw(spark, lines))).collect()}


# ---------------- validation / cleaning ----------------
def test_valid_events_pass(spark):
    lines = [ev("a", "apartment.created", apt(1)), ev("b", "reservation.created", res(1, 1)), ev("c", "apartment.deleted", {"apartment_id": 1})]
    rows = validated(spark, lines)
    assert all(r["is_valid"] for r in rows.values()), [r["invalid_reason"] for r in rows.values()]


def test_invalid_events_are_flagged_with_reason(spark):
    bad = {
        "negative_price": ev("1", "apartment.created", apt(1, price=-5)),
        "missing_city": ev("2", "apartment.created", apt(2, city="")),
        "bad_type": ev("3", "apartment.created", apt(3, type_="castle")),
        "bad_status": ev("4", "apartment.created", apt(4, status="weird")),
        "zero_nights": ev("5", "reservation.created", res(5, 1, nights=0)),
        "unknown": ev("6", "unknown.event", {"foo": 1}),
        "malformed": "{this is not json",
        "no_id": json.dumps({"type": "apartment.created", "occurred_at": "2026-01-01T00:00:00Z", "data": apt(7)}),
        "bad_date": ev("8", "apartment.created", apt(8), at="yesterday"),
    }
    rows = validated(spark, list(bad.values()))
    for name, line in bad.items():
        assert rows[line]["is_valid"] is False, name
    assert rows[bad["malformed"]]["invalid_reason"] == "malformed_json"
    assert rows[bad["unknown"]]["invalid_reason"] == "unknown_event_type"
    assert rows[bad["negative_price"]]["invalid_reason"] == "bad_apartment_payload"
    assert rows[bad["zero_nights"]]["invalid_reason"] == "bad_reservation_payload"


def test_duplicates_are_removed(spark):
    e = ev("same", "apartment.created", apt(1))
    parsed = transform.validate_events(transform.parse_events(raw(spark, [e, e, e, ev("other", "apartment.created", apt(2))])))
    deduped, removed = transform.deduplicate(parsed.filter("is_valid"))
    assert removed == 2
    assert deduped.count() == 2


# ---------------- state reconstruction ----------------
def test_latest_state_wins_and_deleted_are_dropped(spark):
    lines = [
        ev("1", "apartment.created", apt(1, price=300), "2026-01-01T10:00:00Z"),
        ev("2", "apartment.updated", apt(1, price=350), "2026-02-01T10:00:00Z"),
        ev("3", "apartment.created", apt(2, price=500), "2026-01-05T10:00:00Z"),
        ev("4", "apartment.deleted", {"apartment_id": 2}, "2026-01-06T10:00:00Z"),
    ]
    events = transform.validate_events(transform.parse_events(raw(spark, lines))).filter("is_valid")
    rows = {r["apartment_id"]: r for r in transform.latest_apartments(events).collect()}
    assert set(rows) == {1}
    assert rows[1]["price_monthly"] == 350


def test_out_of_order_delivery_is_handled(spark):
    lines = [ev("2", "apartment.updated", apt(1, price=350), "2026-02-01T10:00:00Z"), ev("1", "apartment.created", apt(1, price=300), "2026-01-01T10:00:00Z")]
    events = transform.validate_events(transform.parse_events(raw(spark, lines))).filter("is_valid")
    assert transform.latest_apartments(events).first()["price_monthly"] == 350


# ---------------- statistics ----------------
def stats_for(spark, lines):
    events = transform.validate_events(transform.parse_events(raw(spark, lines))).filter("is_valid")
    s = transform.compute_statistics(events)
    return {k: [r.asDict() for r in v.collect()] for k, v in s.items()}


def test_statistics(spark):
    lines = [
        ev("a1", "apartment.created", apt(1, "Prishtina", "Dardania", 400, 2, area=80), "2026-01-10T10:00:00Z"),
        ev("a2", "apartment.created", apt(2, "Prishtina", "Dardania", 600, 3, area=100), "2026-02-10T10:00:00Z"),
        ev("a3", "apartment.created", apt(3, "Prizren", "Qendra", 200, 2, area=50), "2026-02-12T10:00:00Z"),
        ev("a4", "apartment.created", apt(4, "Peja", "Qendra", 999, 1, status="pending"), "2026-02-12T10:00:00Z"),  # pending -> excluded
        ev("r1", "reservation.created", res(1, 1, nights=60, total=800), "2026-03-02T10:00:00Z"),
        ev("r2", "reservation.created", res(2, 1, nights=30, total=400), "2026-03-15T10:00:00Z"),
        ev("r3", "reservation.created", res(3, 3, "Prizren", "Qendra", nights=30, total=200), "2026-04-01T10:00:00Z"),
        ev("r3b", "reservation.status_changed", res(3, 3, "Prizren", "Qendra", nights=30, total=200, status="cancelled"), "2026-04-02T10:00:00Z"),  # cancelled -> excluded
    ]
    s = stats_for(spark, lines)

    city = {r["city"]: r for r in s["city_stats"]}
    assert set(city) == {"Prishtina", "Prizren"}
    assert city["Prishtina"]["apartment_count"] == 2 and city["Prishtina"]["avg_price"] == 500.0
    assert city["Prishtina"]["min_price"] == 400 and city["Prishtina"]["max_price"] == 600
    assert city["Prizren"]["avg_price_per_m2"] == 4.0

    monthly = {r["month"]: r for r in s["monthly"]}
    assert monthly["2026-01"]["listings_count"] == 1 and monthly["2026-02"]["listings_count"] == 2  # a2 + a3; pending a4 excluded
    assert monthly["2026-02"]["avg_price"] == 400.0

    rs = {r["month"]: r for r in s["reservation_stats"]}
    assert set(rs) == {"2026-03"}
    assert rs["2026-03"]["reservations_count"] == 2 and rs["2026-03"]["total_value"] == 1200.0 and rs["2026-03"]["avg_nights"] == 45.0

    pop = {(r["city"], r["neighborhood"]): r for r in s["popular"]}
    assert pop[("Prishtina", "Dardania")]["popularity_score"] == 2 + 3 * 2
    assert pop[("Prizren", "Qendra")]["reservations_count"] == 0
    assert s["popular"][0]["city"] == "Prishtina"  # sorted by score

    cmp = {(r["city"], r["bedrooms"]): r for r in s["comparison"]}
    national = (400 + 600 + 200) / 3
    assert cmp[("Prizren", 2)]["vs_national_pct"] == round((200 / national - 1) * 100, 2)
    assert cmp[("Prishtina", 3)]["avg_price"] == 600.0


def test_process_counters(spark):
    e = ev("dup", "apartment.created", apt(1))
    lines = [e, e, ev("ok", "apartment.created", apt(2)), "garbage", ev("neg", "apartment.created", apt(3, price=-1))]
    stats, counters, reasons = transform.process(raw(spark, lines))
    assert counters == {"events_read": 5, "events_invalid": 2, "events_duplicate": 1, "events_valid": 2, "events_excluded": 0}
    assert reasons == {"malformed_json": 1, "bad_apartment_payload": 1}
    assert stats["city_stats"].count() == 1


def test_empty_input_does_not_crash(spark):
    stats, counters, _ = transform.process(raw(spark, ["garbage"]))
    assert counters["events_valid"] == 0
    assert stats["city_stats"].count() == 0
    assert stats["comparison"].count() == 0


def test_synthetic_test_events_never_reach_the_statistics(spark):
    lines = [
        ev("real", "apartment.created", apt(10, price=400)),
        ev("test-a", "apartment.created", apt(900001, price=9000)),
        ev("test-r", "reservation.created", res(900001, 900001, total=5000)),
        ev("real-r", "reservation.created", res(5, 10, total=800)),
    ]
    stats, counters, _ = transform.process(raw(spark, lines))
    city = stats["city_stats"].collect()
    assert [(r["apartment_count"], r["max_price"]) for r in city] == [(1, 400)]
    assert counters["events_excluded"] == 2
    assert counters["events_valid"] == 4
    assert [r["total_value"] for r in stats["reservation_stats"].collect()] == [800.0]


def test_excluded_apartments_are_removed_from_every_statistic(spark):
    lines = [
        ev("a", "apartment.created", apt(1, city="Prizren", price=300)),
        ev("b", "apartment.created", apt(2, city="Prishtina", price=500)),
        ev("c", "reservation.created", res(1, 1, city="Prizren", total=900)),
    ]
    stats, counters, _ = transform.process(raw(spark, lines), {1})
    assert [r["city"] for r in stats["city_stats"].collect()] == ["Prishtina"]
    assert stats["reservation_stats"].count() == 0
    assert [r["city"] for r in stats["popular"].collect()] == ["Prishtina"]
    assert counters["events_excluded"] == 2


def test_nothing_is_excluded_by_default(spark):
    lines = [ev("a", "apartment.created", apt(1, city="Prizren")), ev("b", "apartment.created", apt(2))]
    stats, counters, _ = transform.process(raw(spark, lines))
    assert stats["city_stats"].count() == 2
    assert counters["events_excluded"] == 0
