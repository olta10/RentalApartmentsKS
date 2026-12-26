import json

from pyspark.sql import functions as F

from pipeline import ml, transform


def synthetic(spark, n=60):
    """Prices follow an exact rule: 50 + 5*area + 30*bedrooms + 100 if Prishtina (built in the JVM, no Python workers)."""
    df = spark.range(1, n + 1).select(
        F.col("id").alias("apartment_id"),
        F.when(F.col("id") % 2 == 0, "Prishtina").otherwise("Prizren").alias("city"),
        F.lit("apartment").alias("type"),
        (F.col("id") % 4 + 1).cast("int").alias("bedrooms"),
        (40 + (F.col("id") * 7) % 90).cast("int").alias("area_m2"),
    )
    return df.withColumn(
        "price_monthly",
        50 + 5 * F.col("area_m2") + 30 * F.col("bedrooms") + F.when(F.col("city") == "Prishtina", 100).otherwise(0),
    ).withColumn("price_monthly", F.col("price_monthly").cast("double"))


def test_model_learns_a_known_pricing_rule(spark):
    r = ml.train_price_model(synthetic(spark))
    assert r["trained"] is True
    assert r["summary"]["r2"] > 0.99
    assert r["summary"]["rmse"] < r["summary"]["baseline_rmse"] / 5  # far better than guessing the average
    c = dict(r["coefficients"])
    assert 4.5 < c["area_m2"] < 5.5  # true value: 5 EUR per m2
    assert len(r["predictions"]) == 60
    rng = {x[0]: x for x in r["ranges"]}["apartment"]
    assert rng[1] == 60 and rng[2] == 41 and rng[3] == 127  # n, area_min, area_max of the training data
    assert sum(p[4] for p in r["predictions"]) == r["summary"]["n_test"]


def test_estimate_matches_true_price(spark):
    r = ml.train_price_model(synthetic(spark))
    c = dict(r["coefficients"])
    expected = 50 + 5 * 80 + 30 * 2 + 100
    assert abs(ml.estimate(c, "Prishtina", "apartment", 2, 80) - expected) < 15


def test_too_little_data_is_not_trained(spark):
    r = ml.train_price_model(synthetic(spark, n=5))
    assert r == {"trained": False, "n_rows": 5}


def test_process_includes_ml_result(spark):
    lines = []
    for i in range(1, 31):
        d = dict(apartment_id=i, owner_id=2, city="Prishtina" if i % 2 else "Prizren", neighborhood="Qendra", price_monthly=200 + 4 * (40 + i * 3) + i % 3,
                 bedrooms=i % 3 + 1, type="apartment", area_m2=40 + i * 3, status="approved")
        lines.append(json.dumps({"event_id": f"e{i}", "type": "apartment.created", "occurred_at": "2026-03-10T10:00:00.000Z", "version": 1, "data": d}))
    raw = spark.range(1).select(F.explode(F.array(*[F.lit(l) for l in lines])).alias("value"))
    stats, counters, _ = transform.process(raw)
    assert counters["events_valid"] == 30
    assert stats["ml"]["trained"] is True and stats["ml"]["summary"]["r2"] > 0.9


def test_synthetic_test_events_are_excluded_from_training(spark):
    lines = []
    for i in list(range(1, 31)) + list(range(900001, 900021)):
        price = 200 + 4 * (40 + i * 3) if i < 900000 else 5000 - (i % 7) * 600  # test events carry random prices
        d = dict(apartment_id=i, owner_id=2, city="Prishtina" if i % 2 else "Prizren", neighborhood="Qendra", price_monthly=price,
                 bedrooms=i % 3 + 1, type="apartment", area_m2=40 + (i % 100) * 3, status="approved")
        lines.append(json.dumps({"event_id": f"e{i}", "type": "apartment.created", "occurred_at": "2026-03-10T10:00:00.000Z", "version": 1, "data": d}))
    raw = spark.range(1).select(F.explode(F.array(*[F.lit(l) for l in lines])).alias("value"))
    stats, _, _ = transform.process(raw)
    assert stats["ml"]["trained"] is True
    assert len(stats["ml"]["predictions"]) == 30  # only the 30 real apartments


def test_excluded_demo_apartments_leave_the_statistics_but_still_feed_the_price_model(spark):
    lines = []
    for i in range(1, 31):
        d = dict(apartment_id=i, owner_id=2, city="Prishtina" if i % 2 else "Prizren", neighborhood="Qendra", price_monthly=200 + 4 * (40 + i * 3) + i % 3,
                 bedrooms=i % 3 + 1, type="apartment", area_m2=40 + i * 3, status="approved")
        lines.append(json.dumps({"event_id": f"e{i}", "type": "apartment.created", "occurred_at": "2026-03-10T10:00:00.000Z", "version": 1, "data": d}))
    raw = spark.range(1).select(F.explode(F.array(*[F.lit(l) for l in lines])).alias("value"))
    demo_ids = set(range(1, 21))
    stats, counters, _ = transform.process(raw, demo_ids)
    assert sum(r["apartment_count"] for r in stats["city_stats"].collect()) == 10
    assert counters["events_excluded"] == 20
    assert len(stats["ml"]["predictions"]) == 30
