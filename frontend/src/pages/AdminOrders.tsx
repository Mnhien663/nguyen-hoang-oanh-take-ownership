import { useEffect, useState } from "react";
import { getOrders, Order } from "../api";
import { formatVND } from "../utils/money";
import { AdminNav } from "../components/AdminNav";

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  New: { bg: "#118AB2", text: "#fff" },
  Shipping: { bg: "#FFC145", text: "#073B4C" },
  Completed: { bg: "#06D6A0", text: "#073B4C" },
  Cancelled: { bg: "#EF476F", text: "#fff" },
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_COLORS[status] ?? { bg: "#CDD8DB", text: "#073B4C" };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "999px",
        background: style.bg,
        color: style.text,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "0.75rem",
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-content">
      <AdminNav />
      <h1 className="page-title">Đơn hàng</h1>
      {loading && <p style={{ opacity: 0.6 }}>Đang tải...</p>}
      {!loading && orders.length === 0 && (
        <p style={{ opacity: 0.6 }}>Chưa có đơn hàng nào.</p>
      )}
      {orders.length > 0 && (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} data-testid={`order-row-${o.order_code}`}>
                  <td>
                    <span
                      style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.85rem", fontWeight: 600 }}
                      data-testid={`order-code-${o.order_code}`}
                    >
                      {o.order_code}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{o.customer_name}</div>
                    <div style={{ fontSize: "0.8rem", opacity: 0.7 }}>{o.customer_phone}</div>
                  </td>
                  <td style={{ fontSize: "0.85rem" }}>
                    {o.lines.map((l) => (
                      <div key={l.product_id}>
                        {l.product_name} × {l.quantity}
                      </div>
                    ))}
                  </td>
                  <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {formatVND(o.total)}
                  </td>
                  <td><StatusBadge status={o.status} /></td>
                  <td style={{ fontSize: "0.85rem", opacity: 0.7 }}>
                    {new Date(o.created_at).toLocaleDateString("vi-VN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
