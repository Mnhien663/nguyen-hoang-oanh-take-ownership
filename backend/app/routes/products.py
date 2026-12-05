"""Product CRUD routes."""
import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select

from backend.app.db import engine, products

router = APIRouter(prefix="/products", tags=["products"])


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int
    description: str | None = None
    image: str | None = None


class ProductOut(BaseModel):
    id: str
    name: str
    category: str
    grade: str
    battery: int | None
    price: int
    stock: int
    description: str | None
    image: str | None


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _row_to_dict(row) -> dict[str, Any]:
    return dict(row._mapping)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get("", response_model=list[ProductOut])
def list_products():
    with engine.connect() as conn:
        rows = conn.execute(select(products)).fetchall()
    return [_row_to_dict(r) for r in rows]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _row_to_dict(row)


@router.post("", response_model=ProductOut, status_code=201)
def create_product(body: ProductIn):
    new_id = f"p{uuid.uuid4().hex[:8]}"
    row_data = {**body.model_dump(), "id": new_id}
    with engine.connect() as conn:
        conn.execute(products.insert().values(**row_data))
        conn.commit()
        row = conn.execute(
            select(products).where(products.c.id == new_id)
        ).fetchone()
    return _row_to_dict(row)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(product_id: str, body: ProductIn):
    with engine.connect() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            products.update()
            .where(products.c.id == product_id)
            .values(**body.model_dump())
        )
        conn.commit()
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    return _row_to_dict(row)
