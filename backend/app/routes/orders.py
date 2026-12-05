"""Order routes: place an order and list orders."""
import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select

from backend.app.db import engine, order_lines, orders, products
from backend.app.rules.shipping import calculate_total
from backend.app.rules.stock import StockError, validate_stock

router = APIRouter(prefix="/orders", tags=["orders"])


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: list[OrderLineIn]


class OrderLineOut(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: int


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    subtotal: int
    shipping_fee: int
    total: int
    status: str
    created_at: Any
    lines: list[OrderLineOut] = []


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _row_to_dict(row) -> dict[str, Any]:
    return dict(row._mapping)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("", response_model=OrderOut, status_code=201)
def place_order(body: OrderIn):
    if not body.lines:
        raise HTTPException(status_code=400, detail="Order must have at least one line.")

    with engine.connect() as conn:
        # Validate and collect line data
        line_data = []
        subtotal = 0
        for line in body.lines:
            row = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if row is None:
                raise HTTPException(
                    status_code=404, detail=f"Product '{line.product_id}' not found."
                )
            p = _row_to_dict(row)
            try:
                validate_stock(p["stock"], line.quantity, p["name"])
            except StockError as e:
                raise HTTPException(status_code=400, detail=str(e))

            line_subtotal = p["price"] * line.quantity
            subtotal += line_subtotal
            line_data.append(
                {
                    "product_id": p["id"],
                    "product_name": p["name"],
                    "quantity": line.quantity,
                    "unit_price": p["price"],
                }
            )

        shipping_fee, total = calculate_total(subtotal)
        order_code = f"TO-{uuid.uuid4().hex[:8].upper()}"

        # Insert order
        result = conn.execute(
            orders.insert().values(
                order_code=order_code,
                customer_name=body.customer_name,
                customer_phone=body.customer_phone,
                customer_email=body.customer_email,
                customer_address=body.customer_address,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                total=total,
                status="New",
            )
        )
        order_id = result.inserted_primary_key[0]

        # Insert lines and deduct stock
        for ld in line_data:
            conn.execute(order_lines.insert().values(order_id=order_id, **ld))
            conn.execute(
                products.update()
                .where(products.c.id == ld["product_id"])
                .values(stock=products.c.stock - ld["quantity"])
            )

        conn.commit()

        order_row = conn.execute(
            orders.select().where(orders.c.id == order_id)
        ).fetchone()
        lines_rows = conn.execute(
            order_lines.select().where(order_lines.c.order_id == order_id)
        ).fetchall()

    return {
        **_row_to_dict(order_row),
        "lines": [_row_to_dict(r) for r in lines_rows],
    }


@router.get("", response_model=list[OrderOut])
def list_orders():
    with engine.connect() as conn:
        order_rows = conn.execute(
            orders.select().order_by(orders.c.created_at.desc())
        ).fetchall()
        result = []
        for o in order_rows:
            od = _row_to_dict(o)
            lines_rows = conn.execute(
                order_lines.select().where(order_lines.c.order_id == od["id"])
            ).fetchall()
            od["lines"] = [_row_to_dict(r) for r in lines_rows]
            result.append(od)
    return result

@router.patch("/{order_id}/cancel")
def cancel_order(order_id: int):
    with engine.begin() as conn:
        result = conn.execute(
            orders.update()
            .where(orders.c.id == order_id, orders.c.status == "New")
            .values(status="Cancelled")
        )

        if result.rowcount != 1:
            raise HTTPException(
                status_code=409,
                detail="Chỉ có thể hủy đơn đang ở trạng thái Mới.",
            )

        lines = conn.execute(
            order_lines.select().where(order_lines.c.order_id == order_id)
        ).mappings()

        for line in lines:
            conn.execute(
                products.update()
                .where(products.c.id == line["product_id"])
                .values(stock=products.c.stock + line["quantity"])
            )

    return {"status": "Cancelled"}

@router.get("/lookup")
def lookup_orders(phone: str):
    phone = phone.strip()
    if len(phone) != 10 or not phone.startswith("0") or not phone.isascii() or not phone.isdigit():
        raise HTTPException(
            status_code=422,
            detail="Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.",
        )

    statement = (
        orders.select()
        .with_only_columns(orders.c.order_code, orders.c.status)
        .where(orders.c.customer_phone == phone)
        .order_by(orders.c.created_at.desc(), orders.c.id.desc())
    )

    with engine.connect() as conn:
        return [dict(row) for row in conn.execute(statement).mappings()]