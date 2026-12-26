"""Kafka -> PySpark -> MySQL batch job.

Reads every event from the Kafka topic, validates + de-duplicates + aggregates them with PySpark and
stores the results in the analytics_* tables used by the admin dashboard.

Usage:
  python process_events.py                # one run
  python process_events.py --loop 60      # re-run every 60 seconds
"""
import argparse
import glob
import os
import sys
import time
from datetime import datetime

import pyspark
from pyspark.sql import SparkSession

from pipeline import config, sink, transform


def build_spark() -> SparkSession:
    os.environ.setdefault("PYSPARK_PYTHON", sys.executable)
    builder = SparkSession.builder.appName("rental-ks-event-processing").master(os.environ.get("SPARK_MASTER", "local[*]"))
    jars = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "jars", "*.jar")))
    if jars:  # pre-fetched connector jars (python fetch_jars.py) - works offline and on Windows without winutils
        # classpath (not spark.jars) so Spark does not try to copy them, which needs winutils on Windows
        builder = builder.config("spark.driver.extraClassPath", os.pathsep.join(jars)).config("spark.executor.extraClassPath", os.pathsep.join(jars))
    else:  # fall back to Ivy resolution (fine on Linux/Docker with internet access)
        builder = builder.config("spark.jars.packages", f"org.apache.spark:spark-sql-kafka-0-10_2.13:{pyspark.__version__}")
    return (
        builder
        .config("spark.sql.shuffle.partitions", "4")
        .config("spark.ui.enabled", "false")
        .config("spark.sql.session.timeZone", "UTC")
        .getOrCreate()
    )


def run_once(spark: SparkSession) -> dict:
    started = datetime.now()
    raw = (
        spark.read.format("kafka")
        .option("kafka.bootstrap.servers", config.KAFKA_BROKERS)
        .option("subscribe", config.KAFKA_TOPIC)
        .option("startingOffsets", "earliest")
        .option("endingOffsets", "latest")
        .option("failOnDataLoss", "false")
        .load()
        .selectExpr("CAST(value AS STRING) AS value")
    )
    excluded = set() if config.SHOW_DEMO_LISTINGS else sink.demo_apartment_ids()
    stats, counters, reasons = transform.process(raw, excluded)
    written = sink.write_results(stats, counters, started)
    return {"counters": counters, "invalid_reasons": reasons, "rows_written": written}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--loop", type=int, default=0, help="re-run every N seconds (0 = once)")
    args = ap.parse_args()
    spark = build_spark()
    spark.sparkContext.setLogLevel("ERROR")
    try:
        while True:
            result = run_once(spark)
            print(f"[{datetime.now():%H:%M:%S}] processed: {result}", flush=True)
            if not args.loop:
                break
            time.sleep(args.loop)
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
