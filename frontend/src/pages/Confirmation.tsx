import { useLocation, Link } from "react-router-dom";
import { Order } from "../api";
import { formatVND } from "../utils/money";

export function Confirmation() {
  const { state } = useLocation() as { state: { order: Order } | null };

  if (!state?.order) {
    return (
      <div className="page-content">
        <p>Không tìm thấy thông tin đơn hàng. <Link to="/">Quay về trang chủ</Link></p>
      </div>
    );
  }

  const { order } = state;

  return (
    <div className="page-content" style={{ maxWidth: "600px" }}>
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: "var(--color-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            fontSize: "1.5rem",
          }}
        >
          ✓
        </div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "8px" }}>
          Đặt hàng thành công
        </h1>
        <p style={{ color: "var(--color-midnight)", opacity: 0.7, marginBottom: "28px" }}>
          Chúng tôi sẽ liên hệ sớm để xác nhận giao hàng.
        </p>

        <div
          style={{
            background: "var(--color-bg)",
            borderRadius: "8px",
            padding: "20px",
            marginBottom: "24px",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontWeight: 600 }}>Mã đơn hàng</span>
            <span
              style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}
              data-testid="order-code"
            >
              {order.order_code}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontWeight: 600 }}>Khách hàng</span>
            <span>{order.customer_name}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 600 }}>Tổng tiền</span>
            <span
              style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}
              data-testid="order-total"
            >
              {formatVND(order.total)}
            </span>
          </div>
        </div>

        <Link to="/" className="btn btn-primary">
          Tiếp tục mua hàng
        </Link>
      </div>
    </div>
  );
}
