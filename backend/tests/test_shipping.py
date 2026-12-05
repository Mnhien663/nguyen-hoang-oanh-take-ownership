"""Tests for the shipping fee rule."""
import pytest
from backend.app.rules.shipping import calculate_shipping, calculate_total, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


class TestCalculateShipping:
    def test_below_threshold_pays_fee(self):
        assert calculate_shipping(499_999) == SHIPPING_FEE

    def test_exactly_at_threshold_is_free(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD) == 0

    def test_above_threshold_is_free(self):
        assert calculate_shipping(1_000_000) == 0

    def test_zero_subtotal_pays_fee(self):
        assert calculate_shipping(0) == SHIPPING_FEE

    def test_one_vnd_below_threshold(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD - 1) == SHIPPING_FEE


class TestCalculateTotal:
    def test_total_below_threshold(self):
        fee, total = calculate_total(190_000)
        assert fee == 30_000
        assert total == 220_000

    def test_total_at_threshold(self):
        fee, total = calculate_total(500_000)
        assert fee == 0
        assert total == 500_000

    def test_total_above_threshold(self):
        fee, total = calculate_total(600_000)
        assert fee == 0
        assert total == 600_000
