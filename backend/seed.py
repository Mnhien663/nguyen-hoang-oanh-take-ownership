"""Reset the database: drop all data and reload the 10 sample products."""
import json
import sys
from pathlib import Path

# Allow running as `uv run python backend/seed.py` from the repo root
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend.app.db import _load_seed, engine, metadata, order_lines, orders, products


def seed():
    metadata.create_all(engine)
    with engine.connect() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        _load_seed(conn)
        conn.commit()
    print("Database reset: 10 products loaded, all orders deleted.")


if __name__ == "__main__":
    seed()
