"""Shared test fixtures using an isolated in-memory database."""
import os
import pytest

# Point to an in-memory SQLite before importing anything from the app
os.environ["DATABASE_URL"] = "sqlite:///file::memory:?cache=shared&uri=true"

from sqlalchemy import create_engine, text
from backend.app import db as app_db
from backend.app.db import metadata, _load_seed


@pytest.fixture(autouse=True)
def test_db():
    """Create a fresh in-memory DB for every test."""
    engine = create_engine(
        "sqlite:///file::memory:?cache=shared&uri=true",
        connect_args={"check_same_thread": False},
    )
    # Patch the global engine used by the app
    app_db.engine = engine
    metadata.create_all(engine)
    with engine.connect() as conn:
        _load_seed(conn)
        conn.commit()
    yield engine
    metadata.drop_all(engine)
