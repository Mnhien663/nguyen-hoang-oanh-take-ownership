import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, Product } from "../api";
import { GradeBadge, gradeLabel } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { formatVND } from "../utils/money";
import { useCart } from "../context/CartContext";

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProduct(id)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-content"><p>Đang tải...</p></div>;
  if (!product) return <div className="page-content"><p>Không tìm thấy sản phẩm.</p></div>;

  const soldOut = product.stock === 0;

  function handleAdd() {
    if (!product) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="page-content">
      <button
        className="btn btn-ghost"
        style={{ marginBottom: "24px", fontSize: "0.875rem" }}
        onClick={() => navigate(-1)}
      >
        ← Quay lại
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
          gap: "40px",
          alignItems: "start",
        }}
      >
        {/* Image */}
        <div
          className="card"
          style={{ overflow: "hidden", background: "#F0F4F5", aspectRatio: "4/3" }}
        >
          {product.image ? (
            <img
              src={`/${product.image}`}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--color-sea-mist)",
              }}
            >
              Không có ảnh
            </div>
          )}
        </div>

        {/* Details */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>{product.name}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: "0.875rem", color: "var(--color-midnight)", opacity: 0.7 }}>
              {gradeLabel(product.grade)}
            </span>
          </div>

          {product.battery !== null && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>Pin:</span>
              <BatteryBar value={product.battery} showBar />
            </div>
          )}

          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "var(--color-midnight)",
            }}
            data-testid="product-price"
          >
            {formatVND(product.price)}
          </p>

          {product.description && (
            <p style={{ fontSize: "0.9rem", lineHeight: 1.65, color: "var(--color-midnight)", opacity: 0.85 }}>
              {product.description}
            </p>
          )}

          <p style={{ fontSize: "0.875rem" }}>
            <strong>Tồn kho:</strong>{" "}
            {soldOut ? (
              <span className="badge-sold-out">Sold out</span>
            ) : (
              <span data-testid="product-stock">{product.stock} chiếc</span>
            )}
          </p>

          {!soldOut && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <label style={{ fontSize: "0.875rem", fontWeight: 600 }}>Số lượng:</label>
              <input
                type="number"
                className="form-input"
                style={{ width: "80px" }}
                min={1}
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                data-testid="qty-input"
              />
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ alignSelf: "flex-start", padding: "12px 28px" }}
            onClick={handleAdd}
            disabled={soldOut}
            data-testid="add-to-cart-btn"
          >
            {soldOut ? "Hết hàng" : added ? "Đã thêm ✓" : "Thêm vào giỏ"}
          </button>
        </div>
      </div>
    </div>
  );
}
