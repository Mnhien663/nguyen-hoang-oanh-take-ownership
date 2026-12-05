import { useEffect, useState } from "react";
import { cancelOrder, getOrders, Order } from "../api";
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
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  const visibleOrders = statusFilter
    ? orders.filter((order) => order.status === statusFilter)
    : orders;
  
  const selectedOrder = orders.find((order) => order.id === selectedOrderId);

  async function handleCancel(order: Order) {
    if (!window.confirm(`Hủy đơn ${order.order_code} và hoàn lại tồn kho?`)) {
      return;
    }

    setCancellingId(order.id);
    try {
      await cancelOrder(order.id);
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? { ...item, status: "Cancelled" } : item
        )
      );
    } catch {
      window.alert("Không thể hủy đơn. Hãy tải lại trang để kiểm tra trạng thái.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="page-content">
      <AdminNav />
      <h1 className="page-title">Đơn hàng</h1>
      <div style={{ marginBottom: 16 }}>
      <label htmlFor="order-status-filter">Trạng thái</label>
      <select
        id="order-status-filter"
        className="form-input"
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value)}
      >
        <option value="">Tất cả</option>
        <option value="New">Mới</option>
        <option value="Shipping">Đang giao</option>
        <option value="Completed">Hoàn thành</option>
        <option value="Cancelled">Đã hủy</option>
      </select>
    </div>
      {loading && <p style={{ opacity: 0.6 }}>Đang tải...</p>}
      {!loading && visibleOrders.length === 0 && (
        <p style={{ opacity: 0.6 }}>Không có đơn hàng phù hợp.</p>
      )}
      {selectedOrder && (
        <section className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
            <h2>Chi tiết đơn {selectedOrder.order_code}</h2>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setSelectedOrderId(null)}
            >
              Đóng
            </button>
          </div>

          <p><strong>Họ tên:</strong> {selectedOrder.customer_name}</p>
          <p><strong>Số điện thoại:</strong> {selectedOrder.customer_phone}</p>
          <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
          <p><strong>Địa chỉ:</strong> {selectedOrder.customer_address}</p>
          <p><strong>Trạng thái:</strong> <StatusBadge status={selectedOrder.status} /></p>

          <h3 style={{ marginTop: 16 }}>Sản phẩm</h3>
          <ul style={{ paddingLeft: 24 }}>
            {selectedOrder.lines.map((line) => (
              <li key={line.product_id}>
                {line.product_name} × {line.quantity}
                {" — "}
                {formatVND(line.unit_price)} mỗi chiếc
              </li>
            ))}
          </ul>

          <p><strong>Tạm tính:</strong> {formatVND(selectedOrder.subtotal)}</p>
          <p><strong>Phí vận chuyển:</strong> {formatVND(selectedOrder.shipping_fee)}</p>
          <p><strong>Tổng tiền:</strong> {formatVND(selectedOrder.total)}</p>
        </section>
      )}
      {visibleOrders.length > 0 && (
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
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((o) => (
                <tr key={o.id} data-testid={`order-row-${o.order_code}`}>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      data-testid={`order-code-${o.order_code}`}
                      aria-expanded={selectedOrderId === o.id}
                      onClick={() =>
                        setSelectedOrderId((current) => (current === o.id ? null : o.id))
                      }
                    >
                      {o.order_code}
                    </button>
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
                  <td>
                    {o.status === "New" && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={cancellingId !== null}
                        onClick={() => handleCancel(o)}
                      >
                        {cancellingId === o.id ? "Đang hủy..." : "Hủy đơn"}
                      </button>
                    )}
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
