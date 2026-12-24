"""Rent-price prediction with Spark MLlib (multiple linear regression).

Goal: estimate a fair monthly rent from area, bedrooms, city and apartment type, so that
  - owners get a suggested price when they create a listing, and
  - the admin dashboard can flag listings priced far above / below the market.

Why linear regression: with ~50-1000 listings a simple, interpretable model beats a complex one,
and its coefficients ("+X EUR per extra m2") can be explained and stored in the database, so the
backend can compute estimates without calling Spark at request time.
"""
import math

from pyspark.ml.evaluation import RegressionEvaluator
from pyspark.ml.feature import VectorAssembler
from pyspark.ml.regression import LinearRegression
from pyspark.sql import functions as F

TEST_ID_START = 900000  # ids from the synthetic test-event generator; excluded from training
MIN_ROWS = 10  # below this a train/test split is meaningless
SEED = 42


def _features(apts, cities, types):
    """Adds numeric columns f0..fN and returns (df, human-readable feature names)."""
    names = ["area_m2", "bedrooms"]
    cols = ["area_m2", "bedrooms"]
    df = apts.withColumn("area_m2", F.col("area_m2").cast("double")).withColumn("bedrooms", F.col("bedrooms").cast("double"))
    for i, c in enumerate(cities):
        df = df.withColumn(f"city_{i}", F.when(F.col("city") == c, 1.0).otherwise(0.0))
        cols.append(f"city_{i}")
        names.append(f"city={c}")
    for i, t in enumerate(types):
        df = df.withColumn(f"type_{i}", F.when(F.col("type") == t, 1.0).otherwise(0.0))
        cols.append(f"type_{i}")
        names.append(f"type={t}")
    df = VectorAssembler(inputCols=cols, outputCol="features").transform(df)
    return df, names


def train_price_model(apts):
    """`apts`: approved apartments (apartment_id, city, type, bedrooms, area_m2, price_monthly).

    Returns {"trained": False, ...} when there is too little data, otherwise a dict with the
    model summary, coefficients and one prediction per apartment (all plain Python values).
    """
    n = apts.count()
    if n < MIN_ROWS:
        return {"trained": False, "n_rows": n}

    cities = sorted(r[0] for r in apts.select("city").distinct().collect())
    types = sorted(r[0] for r in apts.select("type").distinct().collect())
    df, names = _features(apts, cities, types)

    train, test = df.randomSplit([0.8, 0.2], seed=SEED)
    n_train, n_test = train.count(), test.count()
    if n_train == 0 or n_test == 0:
        return {"trained": False, "n_rows": n}

    lr = LinearRegression(featuresCol="features", labelCol="price_monthly", predictionCol="prediction", regParam=0.01, elasticNetParam=0.0)
    model = lr.fit(train)

    pred_test = model.transform(test)

    def ev(metric):
        return RegressionEvaluator(labelCol="price_monthly", predictionCol="prediction", metricName=metric).evaluate(pred_test)

    # Baseline = always predict the average training price; the model must beat it to be useful.
    mean_price = train.agg(F.avg("price_monthly")).first()[0]
    baseline_rmse = pred_test.agg(F.sqrt(F.avg((F.col("price_monthly") - F.lit(mean_price)) ** 2))).first()[0]

    rows = model.transform(df).select("apartment_id", "price_monthly", "prediction").collect()
    test_ids = {r[0] for r in test.select("apartment_id").collect()}
    predictions = []
    for r in rows:
        actual, pred = float(r["price_monthly"]), max(float(r["prediction"]), 0.0)
        diff = round((actual - pred) / pred * 100, 2) if pred > 0 else 0.0
        predictions.append((int(r["apartment_id"]), round(actual, 2), round(pred, 2), diff, 1 if r["apartment_id"] in test_ids else 0))

    # Range of the training data per apartment type: a linear model extrapolates badly outside it,
    # so the backend refuses to give an estimate for inputs outside these ranges.
    ranges = [(r["type"], int(r["n"]), int(r["amin"]), int(r["amax"]), float(r["pmin"]), float(r["pmax"])) for r in apts.groupBy("type").agg(
        F.count("*").alias("n"), F.min("area_m2").alias("amin"), F.max("area_m2").alias("amax"),
        F.min("price_monthly").alias("pmin"), F.max("price_monthly").alias("pmax")).collect()]

    coefficients = [("intercept", float(model.intercept))] + [(nm, float(c)) for nm, c in zip(names, model.coefficients.toArray())]
    return {
        "trained": True,
        "summary": {
            "algorithm": "LinearRegression (Spark MLlib, ridge 0.01)",
            "n_train": n_train, "n_test": n_test,
            "rmse": round(ev("rmse"), 2), "mae": round(ev("mae"), 2), "r2": round(ev("r2"), 4),
            "baseline_rmse": round(float(baseline_rmse), 2),
            "intercept": float(model.intercept),
        },
        "coefficients": coefficients,
        "predictions": predictions,
        "ranges": ranges,
    }


def estimate(coefficients: dict, city: str, type_: str, bedrooms: int, area_m2: int):
    """Reference implementation of the estimate (the backend does the same arithmetic in JS)."""
    v = coefficients["intercept"] + coefficients["area_m2"] * area_m2 + coefficients["bedrooms"] * bedrooms
    v += coefficients.get(f"city={city}", 0.0) + coefficients.get(f"type={type_}", 0.0)
    return max(round(v, 2), 0.0) if not math.isnan(v) else None
