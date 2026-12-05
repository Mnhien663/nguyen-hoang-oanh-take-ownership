import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatVND, calcTotal } from "../utils/money";
import { GradeBadge } from "../components/GradeBadge";

export function Cart() {
  const { items, updateQuantity, removeItem } = useCart();

  const subtotal = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const { shipping, total } = calcTotal(subtotal);

  if (items.length === 0) {
    return (
      <div className="page-content" style={{ textAlign: "center", paddingTop: "80px" }}>
        <p style={{ fontSize: "1.1rem", marginBottom: "20px" }}>Giỏ hàng trống.</p>
        <Link to="/" className="btn btn-primary">
          Tiếp tục mua hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="page-content">
      <h1 className="page-title">Giỏ hàng</h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "32px", alignItems: "start" }}>
        {/* Items */}
        <div className="card" style={{ padding: "0" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.product.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {item.product.image && (
                        <img
                          src={`/${item.product.image}`}
                          alt={item.product.name}
                          style={{ width: "56px", height: "44px", objectFit: "cover", borderRadius: "6px" }}
                        />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                          {item.product.name}
                        </div>
                        <GradeBadge grade={item.product.grade} />
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap" }}>
                    {formatVND(item.product.price)}
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-input"
                      style={{ width: "72px" }}
                      min={1}
                      max={item.product.stock}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(
                          item.product.id,
                          Math.max(1, Math.min(item.product.stock, Number(e.target.value)))
                        )
                      }
                      data-testid={`cart-qty-${item.product.id}`}
                    />
                  </td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap" }}>
                    {formatVND(item.product.price * item.quantity)}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                      onClick={() => removeItem(item.product.id)}
                      data-testid={`remove-item-${item.product.id}`}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Tóm tắt đơn hàng</h2>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Tạm tính</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }} data-testid="cart-subtotal">
              {formatVND(subtotal)}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Phí giao hàng</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }} data-testid="cart-shipping">
              {shipping === 0 ? "Miễn phí" : formatVND(shipping)}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 700,
              fontSize: "1.05rem",
              paddingTop: "12px",
              borderTop: "2px solid var(--color-bg)",
            }}
          >
            <span>Tổng cộng</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }} data-testid="cart-total">
              {formatVND(total)}
            </span>
          </div>
          <Link to="/checkout" className="btn btn-primary" style={{ textAlign: "center" }} data-testid="checkout-btn">
            Đặt hàng
          </Link>
          <Link to="/" style={{ textAlign: "center", fontSize: "0.875rem", opacity: 0.7 }}>
            Tiếp tục mua hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
