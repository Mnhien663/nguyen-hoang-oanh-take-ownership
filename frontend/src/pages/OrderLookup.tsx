import { useState } from "react";
import type { FormEvent } from "react";
import { lookupOrders } from "../api";
import type { OrderLookupResult } from "../api";

const statusLabels: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn thành",
  Cancelled: "Đã hủy",
};

export function OrderLookup() {
  const [phone, setPhone] = useState("");
  const [results, setResults] = useState<OrderLookupResult[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResults(null);
    setError("");

    const number = phone.trim();
    if (!/^0\d{9}$/.test(number)) {
      setError("Nhập số điện thoại gồm 10 chữ số, bắt đầu bằng 0.");
      return;
    }

    setLoading(true);
    try {
      setResults(await lookupOrders(number));
    } catch {
      setError("Không tra cứu được đơn hàng. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-content">
      <h1 className="page-title">Tra cứu đơn hàng</h1>

      <form className="card" style={{ padding: 24 }} onSubmit={handleSubmit}>
        <label className="form-label" htmlFor="lookup-phone">
          Số điện thoại đã dùng khi đặt hàng
        </label>
        <input
          id="lookup-phone"
          className="form-input"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          disabled={loading}
        />
        <button
          className="btn btn-primary"
          style={{ marginTop: 12 }}
          type="submit"
          disabled={loading}
        >
          {loading ? "Đang tra cứu..." : "Tra cứu"}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>

      {results !== null && (
        <div className="card" style={{ padding: 24, marginTop: 16 }}>
          {results.length === 0 ? (
            <p>Không tìm thấy đơn hàng cho số điện thoại này.</p>
          ) : (
            <ul style={{ paddingLeft: 24 }}>
              {results.map((order) => (
                <li key={order.order_code}>
                  <strong>{order.order_code}</strong>
                  {" — "}
                  {statusLabels[order.status] ?? order.status}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}