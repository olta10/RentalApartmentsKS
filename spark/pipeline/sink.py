"""Writes Spark results into MySQL (results are small aggregates, so they are collected and written in one transaction)."""
from datetime import datetime

import pymysql

from . import config


def _rows(df, cols):
    return [tuple(r[c] for c in cols) for r in df.collect()]


TABLES = {
    "city_stats": ("analytics_city_stats", ["city", "apartment_count", "avg_price", "min_price", "max_price", "avg_price_per_m2"]),
    "monthly": ("analytics_monthly_listings", ["month", "listings_count", "avg_price"]),
    "reservation_stats": ("analytics_reservation_stats", ["month", "reservations_count", "total_value", "avg_nights"]),
    "popular": ("analytics_popular_locations", ["city", "neighborhood", "listings_count", "reservations_count", "popularity_score"]),
    "comparison": ("analytics_price_comparison", ["city", "bedrooms", "listings_count", "avg_price", "vs_national_pct"]),
}


# Same definitions as database/schema.sql; created here if missing so the job also runs against a
# database that was initialised without the ML tables.
ML_DDL = [
    """CREATE TABLE IF NOT EXISTS analytics_ml_model (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY, trained_at DATETIME NOT NULL, algorithm VARCHAR(80) NOT NULL,
      n_train INT UNSIGNED NOT NULL, n_test INT UNSIGNED NOT NULL, rmse DOUBLE NOT NULL, mae DOUBLE NOT NULL,
      r2 DOUBLE NOT NULL, baseline_rmse DOUBLE NOT NULL, intercept DOUBLE NOT NULL) ENGINE=InnoDB""",
    """CREATE TABLE IF NOT EXISTS analytics_ml_coefficients (
      feature VARCHAR(120) NOT NULL PRIMARY KEY, coefficient DOUBLE NOT NULL) ENGINE=InnoDB""",
    """CREATE TABLE IF NOT EXISTS analytics_ml_predictions (
      apartment_id INT UNSIGNED NOT NULL PRIMARY KEY, actual_price DECIMAL(10,2) NOT NULL,
      predicted_price DECIMAL(10,2) NOT NULL, diff_pct DECIMAL(8,2) NOT NULL, is_test TINYINT(1) NOT NULL) ENGINE=InnoDB""",
    """CREATE TABLE IF NOT EXISTS analytics_ml_ranges (
      type VARCHAR(30) NOT NULL PRIMARY KEY, n INT UNSIGNED NOT NULL, area_min INT UNSIGNED NOT NULL, area_max INT UNSIGNED NOT NULL,
      price_min DECIMAL(10,2) NOT NULL, price_max DECIMAL(10,2) NOT NULL) ENGINE=InnoDB""",
]


def _write_ml(cur, ml):
    for ddl in ML_DDL:
        cur.execute(ddl)
    for t in ("analytics_ml_model", "analytics_ml_coefficients", "analytics_ml_predictions", "analytics_ml_ranges"):
        cur.execute(f"DELETE FROM {t}")
    if not ml or not ml.get("trained"):
        return 0
    s = ml["summary"]
    cur.execute(
        "INSERT INTO analytics_ml_model (id, trained_at, algorithm, n_train, n_test, rmse, mae, r2, baseline_rmse, intercept) VALUES (1,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
        (datetime.now(), s["algorithm"], s["n_train"], s["n_test"], s["rmse"], s["mae"], s["r2"], s["baseline_rmse"], s["intercept"]),
    )
    cur.executemany("INSERT INTO analytics_ml_coefficients (feature, coefficient) VALUES (%s,%s)", ml["coefficients"])
    cur.executemany("INSERT INTO analytics_ml_predictions (apartment_id, actual_price, predicted_price, diff_pct, is_test) VALUES (%s,%s,%s,%s,%s)", ml["predictions"])
    cur.executemany("INSERT INTO analytics_ml_ranges (type, n, area_min, area_max, price_min, price_max) VALUES (%s,%s,%s,%s,%s,%s)", ml["ranges"])
    return len(ml["predictions"])


def demo_apartment_ids(db_config: dict | None = None) -> set:
    conn = pymysql.connect(**(db_config or config.DB))
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM apartments WHERE is_demo = 1")
            return {row[0] for row in cur.fetchall()}
    finally:
        conn.close()


def write_results(stats: dict, counters: dict, started: datetime, db_config: dict | None = None) -> dict:
    conn = pymysql.connect(**(db_config or config.DB), autocommit=False)
    written = {}
    try:
        with conn.cursor() as cur:
            for key, (table, cols) in TABLES.items():
                rows = _rows(stats[key], cols)
                cur.execute(f"DELETE FROM {table}")  # table names are constants above, never user input
                if rows:
                    cur.executemany(f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({', '.join(['%s'] * len(cols))})", rows)
                written[table] = len(rows)
            written["analytics_ml_predictions"] = _write_ml(cur, stats.get("ml"))
            cur.execute(
                "INSERT INTO processing_runs (started_at, finished_at, events_read, events_invalid, events_duplicate, events_valid) VALUES (%s,%s,%s,%s,%s,%s)",
                (started, datetime.now(), counters["events_read"], counters["events_invalid"], counters["events_duplicate"], counters["events_valid"]),
            )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return written
