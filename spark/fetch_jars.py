"""Downloads the Spark-Kafka connector jars (once) into spark/jars so no Ivy/Hadoop resolution is needed at runtime."""
import sys
import urllib.request
from pathlib import Path

import pyspark

V = pyspark.__version__
JARS = [
    f"org/apache/spark/spark-sql-kafka-0-10_2.13/{V}/spark-sql-kafka-0-10_2.13-{V}.jar",
    f"org/apache/spark/spark-token-provider-kafka-0-10_2.13/{V}/spark-token-provider-kafka-0-10_2.13-{V}.jar",
    "org/apache/kafka/kafka-clients/3.9.1/kafka-clients-3.9.1.jar",
    "org/apache/commons/commons-pool2/2.12.0/commons-pool2-2.12.0.jar",
]
dest = Path(__file__).parent / "jars"
dest.mkdir(exist_ok=True)
for j in JARS:
    out = dest / j.rsplit("/", 1)[1]
    if out.exists():
        continue
    print("downloading", out.name, flush=True)
    urllib.request.urlretrieve(f"https://repo1.maven.org/maven2/{j}", out)
print("jars ready:", ", ".join(p.name for p in sorted(dest.glob("*.jar"))))
