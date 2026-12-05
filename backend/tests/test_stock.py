"""Tests for stock validation and order placement."""
import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.rules.stock import validate_stock, StockError


class TestValidateStock:
    def test_valid_purchase(self):
        validate_stock(5, 3)  # should not raise

    def test_exact_stock(self):
        validate_stock(5, 5)  # should not raise

    def test_out_of_stock_raises(self):
        with pytest.raises(StockError, match="out of stock"):
            validate_stock(0, 1)

    def test_exceeds_stock_raises(self):
        with pytest.raises(StockError, match="Only 2"):
            validate_stock(2, 5)

    def test_zero_quantity_raises(self):
        with pytest.raises(StockError, match="at least 1"):
            validate_stock(10, 0)


class TestOrderPlacement:
    def setup_method(self):
        self.client = TestClient(app)

    def test_place_order_decrements_stock(self, test_db):
        # d05 = Google Pixel 6, stock 8
        before = self.client.get("/api/products/d05").json()
        initial_stock = before["stock"]

        resp = self.client.post("/api/orders", json={
            "customer_name": "Nguyen Van A",
            "customer_phone": "0901234567",
            "customer_email": "a@example.com",
            "customer_address": "123 Test Street",
            "lines": [{"product_id": "d05", "quantity": 2}],
        })
        assert resp.status_code == 201
        after = self.client.get("/api/products/d05").json()
        assert after["stock"] == initial_stock - 2

    def test_order_appears_in_list(self, test_db):
        resp = self.client.post("/api/orders", json={
            "customer_name": "Tran Thi B",
            "customer_phone": "0912345678",
            "customer_email": "b@example.com",
            "customer_address": "456 Test Road",
            "lines": [{"product_id": "d01", "quantity": 1}],
        })
        assert resp.status_code == 201
        order_code = resp.json()["order_code"]

        orders = self.client.get("/api/orders").json()
        codes = [o["order_code"] for o in orders]
        assert order_code in codes

    def test_reject_out_of_stock(self, test_db):
        # d03 = Dell XPS 13, stock 0
        resp = self.client.post("/api/orders", json={
            "customer_name": "Le Van C",
            "customer_phone": "0923456789",
            "customer_email": "c@example.com",
            "customer_address": "789 Test Ave",
            "lines": [{"product_id": "d03", "quantity": 1}],
        })
        assert resp.status_code == 400

    def test_reject_exceeding_stock(self, test_db):
        # d04 = iPhone 13 Pro, stock 3
        resp = self.client.post("/api/orders", json={
            "customer_name": "Pham Thi D",
            "customer_phone": "0934567890",
            "customer_email": "d@example.com",
            "customer_address": "321 Test Blvd",
            "lines": [{"product_id": "d04", "quantity": 10}],
        })
        assert resp.status_code == 400
