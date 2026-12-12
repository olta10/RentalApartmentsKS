def test_sink_module_imports_and_declares_all_ml_tables():
    # Guards against syntax errors in the MySQL writer (it is not exercised by the Spark-only tests).
    from pipeline import sink

    created = " ".join(sink.ML_DDL)
    for t in ("analytics_ml_model", "analytics_ml_coefficients", "analytics_ml_predictions", "analytics_ml_ranges"):
        assert f"EXISTS {t}" in created
