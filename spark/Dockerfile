FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends openjdk-17-jre-headless procps && rm -rf /var/lib/apt/lists/*
ENV JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 PYTHONUNBUFFERED=1
WORKDIR /app
COPY spark/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY spark/ .
RUN python fetch_jars.py
RUN useradd -m spark && chown -R spark /app
USER spark
# Re-processes the Kafka topic every 60 s; override with e.g. `--loop 0` for a single run
ENTRYPOINT ["python", "process_events.py"]
CMD ["--loop", "60"]
