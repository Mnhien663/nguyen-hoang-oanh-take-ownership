"""Database engine, table definitions, and auto-seed on first run."""
import json
import os
from pathlib import Path

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    func,
    text,
)
from sqlalchemy.engine import Engine

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parents[2]  # repo root
SEED_FILE = BASE_DIR / "seed" / "seed-products.json"

DB_PATH = os.environ.get("DATABASE_URL", str(BASE_DIR / "data.db"))
if not DB_PATH.startswith("sqlite"):
    DB_PATH = f"sqlite:///{DB_PATH}"
elif not DB_PATH.startswith("sqlite:///"):
    # already a plain path with sqlite prefix — normalise
    pass

if "://" not in DB_PATH:
    DB_PATH = f"sqlite:///{DB_PATH}"

engine: Engine = create_engine(
    DB_PATH,
    connect_args={"check_same_thread": False},
)

metadata = MetaData()

# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------
products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)

# ---------------------------------------------------------------------------
# Init
# ---------------------------------------------------------------------------

def init_db() -> None:
    """Create tables and seed products if the products table is empty."""
    metadata.create_all(engine)
    _auto_seed()


def _auto_seed() -> None:
    """Load seed products when the products table is empty."""
    with engine.connect() as conn:
        count = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
        if count == 0:
            _load_seed(conn)
            conn.commit()


def _load_seed(conn) -> None:
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    rows = [
        {
            "id": p["id"],
            "name": p["name"],
            "category": p["category"],
            "grade": p["grade"],
            "battery": p.get("battery"),
            "price": p["price"],
            "stock": p["stock"],
            "description": p.get("description", ""),
            "image": p.get("image"),
        }
        for p in data["products"]
    ]
    conn.execute(products.insert(), rows)
