"""PySpark transformations for rental events.

All functions are pure DataFrame -> DataFrame (or dict of DataFrames) so they can be
unit-tested with a local SparkSession and reused by the Kafka job.
"""
from pyspark.sql import DataFrame, Window
from pyspark.sql import functions as F
from pyspark.sql import types as T

from . import ml

APARTMENT_EVENTS = ["apartment.created", "apartment.updated", "apartment.deleted"]
RESERVATION_EVENTS = ["reservation.created", "reservation.status_changed"]
APARTMENT_TYPES = ["apartment", "studio", "penthouse", "duplex", "house"]
APARTMENT_STATUSES = ["pending", "approved", "rejected"]
RESERVATION_STATUSES = ["pending", "accepted", "rejected", "cancelled"]

DATA_SCHEMA = T.StructType([
    T.StructField("apartment_id", T.LongType()),
    T.StructField("owner_id", T.LongType()),
    T.StructField("city", T.StringType()),
    T.StructField("neighborhood", T.StringType()),
    T.StructField("price_monthly", T.DoubleType()),
    T.StructField("bedrooms", T.IntegerType()),
    T.StructField("type", T.StringType()),
    T.StructField("area_m2", T.IntegerType()),
    T.StructField("status", T.StringType()),
    T.StructField("reservation_id", T.LongType()),
    T.StructField("renter_id", T.LongType()),
    T.StructField("start_date", T.StringType()),
    T.StructField("end_date", T.StringType()),
    T.StructField("nights", T.IntegerType()),
    T.StructField("total_price", T.DoubleType()),
])
EVENT_SCHEMA = T.StructType([
    T.StructField("event_id", T.StringType()),
    T.StructField("type", T.StringType()),
    T.StructField("occurred_at", T.StringType()),
    T.StructField("version", T.IntegerType()),
    T.StructField("data", DATA_SCHEMA),
])


def parse_events(raw: DataFrame, value_col: str = "value") -> DataFrame:
    """Parses JSON strings into typed columns. Malformed JSON yields a row with null event fields."""
    parsed = raw.select(
        F.col(value_col).cast("string").alias("raw_value"),
        F.from_json(F.col(value_col).cast("string"), EVENT_SCHEMA).alias("e"),
    )
    return parsed.select(
        "raw_value",
        F.col("e.event_id").alias("event_id"),
        F.col("e.type").alias("event_type"),
        F.try_to_timestamp(F.col("e.occurred_at")).alias("occurred_at"),
        F.col("e.data").alias("d"),
    )


def _non_empty(col):
    return col.isNotNull() & (F.length(F.trim(col)) > 0)


def validate_events(parsed: DataFrame) -> DataFrame:
    """Adds `is_valid` and `invalid_reason` columns (data cleaning / validation)."""
    d = F.col("d")
    is_apt_event = F.col("event_type").isin(APARTMENT_EVENTS)
    is_res_event = F.col("event_type").isin(RESERVATION_EVENTS)
    is_deleted = F.col("event_type") == "apartment.deleted"

    apt_ok = (
        d["apartment_id"].isNotNull() & (d["apartment_id"] > 0)
        & _non_empty(d["city"]) & _non_empty(d["neighborhood"])
        & d["price_monthly"].isNotNull() & (d["price_monthly"] > 0) & (d["price_monthly"] < 100000)
        & d["bedrooms"].isNotNull() & (d["bedrooms"] >= 0) & (d["bedrooms"] <= 20)
        & d["type"].isin(APARTMENT_TYPES)
        & d["area_m2"].isNotNull() & (d["area_m2"] > 0)
        & d["status"].isin(APARTMENT_STATUSES)
    )
    deleted_ok = d["apartment_id"].isNotNull() & (d["apartment_id"] > 0)
    res_ok = (
        d["reservation_id"].isNotNull() & (d["reservation_id"] > 0)
        & d["apartment_id"].isNotNull() & (d["apartment_id"] > 0)
        & _non_empty(d["city"]) & _non_empty(d["neighborhood"])
        & d["nights"].isNotNull() & (d["nights"] > 0)
        & d["total_price"].isNotNull() & (d["total_price"] >= 0)
        & d["status"].isin(RESERVATION_STATUSES)
    )
    envelope_ok = _non_empty(F.col("event_id")) & F.col("occurred_at").isNotNull() & d.isNotNull()

    reason = (
        F.when(F.col("event_id").isNull() & F.col("event_type").isNull(), F.lit("malformed_json"))
        .when(~envelope_ok, F.lit("bad_envelope"))
        .when(~(is_apt_event | is_res_event), F.lit("unknown_event_type"))
        .when(is_deleted & ~deleted_ok, F.lit("bad_apartment_payload"))
        .when(is_apt_event & ~is_deleted & ~apt_ok, F.lit("bad_apartment_payload"))
        .when(is_res_event & ~res_ok, F.lit("bad_reservation_payload"))
    )
    return parsed.withColumn("invalid_reason", reason).withColumn("is_valid", F.col("invalid_reason").isNull())


def deduplicate(valid: DataFrame):
    """Removes exact duplicate deliveries (same event_id). Returns (deduped_df, duplicates_removed)."""
    before = valid.count()
    deduped = valid.dropDuplicates(["event_id"])
    return deduped, before - deduped.count()


def latest_apartments(events: DataFrame) -> DataFrame:
    """Latest known state per apartment; deleted apartments are dropped."""
    apt = events.filter(F.col("event_type").isin(APARTMENT_EVENTS))
    w = Window.partitionBy("d.apartment_id").orderBy(F.col("occurred_at").desc(), F.col("event_id").desc())
    latest = apt.withColumn("rn", F.row_number().over(w)).filter("rn = 1").filter(F.col("event_type") != "apartment.deleted")
    return latest.select(
        F.col("d.apartment_id").alias("apartment_id"), F.col("d.city").alias("city"), F.col("d.neighborhood").alias("neighborhood"),
        F.col("d.price_monthly").alias("price_monthly"), F.col("d.bedrooms").alias("bedrooms"), F.col("d.type").alias("type"),
        F.col("d.area_m2").alias("area_m2"), F.col("d.status").alias("status"),
    )


def first_listing_dates(events: DataFrame) -> DataFrame:
    """Month in which each apartment was first created (from apartment.created events)."""
    created = events.filter(F.col("event_type") == "apartment.created")
    return created.groupBy(F.col("d.apartment_id").alias("apartment_id")).agg(F.min("occurred_at").alias("created_at"))


def latest_reservations(events: DataFrame) -> DataFrame:
    """Latest state per reservation, plus the month it was first requested."""
    res = events.filter(F.col("event_type").isin(RESERVATION_EVENTS))
    w = Window.partitionBy("d.reservation_id").orderBy(F.col("occurred_at").desc(), F.col("event_id").desc())
    first = res.groupBy(F.col("d.reservation_id").alias("rid")).agg(F.min("occurred_at").alias("requested_at"))
    latest = res.withColumn("rn", F.row_number().over(w)).filter("rn = 1")
    out = latest.select(
        F.col("d.reservation_id").alias("reservation_id"), F.col("d.apartment_id").alias("apartment_id"), F.col("d.city").alias("city"),
        F.col("d.neighborhood").alias("neighborhood"), F.col("d.nights").alias("nights"), F.col("d.total_price").alias("total_price"),
        F.col("d.status").alias("status"),
    )
    return out.join(first, out.reservation_id == first.rid).drop("rid")


def exclude_listings(events: DataFrame, excluded_apartment_ids=()) -> DataFrame:
    """Drops synthetic test events (ids >= TEST_ID_START) and events about the given apartments (demo listings)."""
    apartment_id = F.col("d.apartment_id")
    reservation_id = F.col("d.reservation_id")
    keep = (apartment_id.isNull() | (apartment_id < ml.TEST_ID_START)) & (reservation_id.isNull() | (reservation_id < ml.TEST_ID_START))
    ids = [int(i) for i in excluded_apartment_ids]
    if ids:
        keep = keep & (apartment_id.isNull() | ~apartment_id.isin(ids))
    return events.filter(keep)


def compute_statistics(events: DataFrame) -> dict:
    """Aggregations that feed the analytics dashboard. `events` must be valid + deduplicated."""
    apts = latest_apartments(events).filter(F.col("status") == "approved").cache()
    first_dates = first_listing_dates(events)
    # Only reservations that are still alive count as demand
    reservations = latest_reservations(events).filter(F.col("status").isin("pending", "accepted")).cache()

    city_stats = apts.groupBy("city").agg(
        F.count("*").alias("apartment_count"),
        F.round(F.avg("price_monthly"), 2).alias("avg_price"),
        F.min("price_monthly").alias("min_price"),
        F.max("price_monthly").alias("max_price"),
        F.round(F.avg(F.col("price_monthly") / F.col("area_m2")), 2).alias("avg_price_per_m2"),
    ).orderBy(F.desc("apartment_count"), "city")

    monthly = (
        apts.join(first_dates, "apartment_id")
        .withColumn("month", F.date_format("created_at", "yyyy-MM"))
        .groupBy("month").agg(F.count("*").alias("listings_count"), F.round(F.avg("price_monthly"), 2).alias("avg_price"))
        .orderBy("month")
    )

    reservation_stats = (
        reservations.withColumn("month", F.date_format("requested_at", "yyyy-MM"))
        .groupBy("month").agg(
            F.count("*").alias("reservations_count"),
            F.round(F.sum("total_price"), 2).alias("total_value"),
            F.round(F.avg("nights"), 2).alias("avg_nights"),
        ).orderBy("month")
    )

    listings_by_loc = apts.groupBy("city", "neighborhood").agg(F.count("*").alias("listings_count"))
    res_by_loc = reservations.groupBy("city", "neighborhood").agg(F.count("*").alias("reservations_count"))
    popular = (
        listings_by_loc.join(res_by_loc, ["city", "neighborhood"], "full_outer")
        .na.fill(0, ["listings_count", "reservations_count"])
        # reservations signal demand more strongly than the mere number of listings
        .withColumn("popularity_score", F.round(F.col("listings_count") + 3 * F.col("reservations_count"), 2))
        .orderBy(F.desc("popularity_score"), "city", "neighborhood")
    )

    national_avg = apts.agg(F.avg("price_monthly")).first()[0]
    comparison = apts.groupBy("city", "bedrooms").agg(F.count("*").alias("listings_count"), F.round(F.avg("price_monthly"), 2).alias("avg_price"))
    comparison = comparison.withColumn("vs_national_pct", F.round((F.col("avg_price") / F.lit(national_avg or 1.0) - 1) * 100, 2)).orderBy("city", "bedrooms")

    return {"city_stats": city_stats, "monthly": monthly, "reservation_stats": reservation_stats, "popular": popular, "comparison": comparison}


def process(raw: DataFrame, excluded_apartment_ids=()):
    """Full pipeline on a DataFrame with a string `value` column.

    Returns (stats, counters, invalid_reasons): the result DataFrames (plus the `ml` dict), the event
    counters, and a count of invalid events per reason.
    """
    parsed = validate_events(parse_events(raw)).cache()
    total = parsed.count()
    invalid = parsed.filter(~F.col("is_valid"))
    n_invalid = invalid.count()
    valid = parsed.filter(F.col("is_valid"))
    deduped, n_dup = deduplicate(valid)
    deduped = deduped.cache()
    analysed = exclude_listings(deduped, excluded_apartment_ids).cache()
    counters = {
        "events_read": total, "events_invalid": n_invalid, "events_duplicate": n_dup, "events_valid": total - n_invalid - n_dup,
        "events_excluded": deduped.count() - analysed.count(),
    }
    reasons = {r["invalid_reason"]: r["count"] for r in invalid.groupBy("invalid_reason").count().collect()}
    stats = compute_statistics(analysed)
    approved = latest_apartments(exclude_listings(deduped)).filter(F.col("status") == "approved")
    stats["ml"] = ml.train_price_model(approved)  # price-prediction model (plain Python dict, not a DataFrame)
    return stats, counters, reasons
