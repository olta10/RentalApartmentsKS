import os
from pathlib import Path


def _load_dotenv():
    """Loads backend/.env for local runs (never overrides real environment variables)."""
    p = Path(__file__).resolve().parents[2] / "backend" / ".env"
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


_load_dotenv()

SHOW_DEMO_LISTINGS = os.environ.get("SHOW_DEMO_LISTINGS", "false").lower() == "true"
KAFKA_BROKERS = os.environ.get("KAFKA_BROKERS", "localhost:9092")
KAFKA_TOPIC = os.environ.get("KAFKA_TOPIC", "rental.events")
DB = dict(
    host=os.environ.get("DB_HOST", "127.0.0.1"),
    port=int(os.environ.get("DB_PORT", "3306")),
    user=os.environ.get("DB_USER", "root"),
    password=os.environ.get("DB_PASSWORD", ""),
    database=os.environ.get("DB_NAME", "rental_ks"),
    charset="utf8mb4",
)
