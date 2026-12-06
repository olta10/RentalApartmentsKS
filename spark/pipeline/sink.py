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
