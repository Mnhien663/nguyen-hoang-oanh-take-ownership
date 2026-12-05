import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { placeOrder } from "../api";
import { formatVND, calcTotal } from "../utils/money";

interface FormState {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

function validateForm(form: FormState): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.customer_name.trim()) errors.customer_name = "Vui lòng nhập họ tên.";
  const phone = form.customer_phone.trim();
  if (!phone) {
    errors.customer_phone = "Vui lòng nhập số điện thoại.";
  } else if (!/^0\d{9}$/.test(phone)) {
    errors.customer_phone = "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.";
  }

  const email = form.customer_email.trim();
  if (!email) {
    errors.customer_email = "Vui lòng nhập email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.customer_email = "Email không đúng định dạng.";
  }
  if (!form.customer_address.trim()) errors.customer_address = "Vui lòng nhập địa chỉ.";
  return errors;
}

export function Checkout() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    customer_address: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const { shipping, total } = calcTotal(subtotal);

  if (items.length === 0) {
    return (
      <div className="page-content">
        <p>Giỏ hàng trống. <a href="/">Quay lại cửa hàng</a></p>
      </div>
    );
  }

  function handleChange(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validateForm(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const order = await placeOrder({
        ...form,
        lines: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      clearCart();
      navigate("/confirmation", { state: { order } });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        "Có lỗi xảy ra. Vui lòng thử lại.";
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const fields: { key: keyof FormState; label: string; type?: string }[] = [
    { key: "customer_name", label: "Họ tên" },
    { key: "customer_phone", label: "Số điện thoại", type: "tel" },
    { key: "customer_email", label: "Email", type: "email" },
    { key: "customer_address", label: "Địa chỉ giao hàng" },
  ];

  return (
    <div className="page-content">
      <h1 className="page-title">Đặt hàng</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "32px", alignItems: "start" }}>
        {/* Form */}
        <form onSubmit={handleSubmit} noValidate data-testid="checkout-form">
          <div className="card" style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>Thông tin nhận hàng</h2>
            {fields.map(({ key, label, type = "text" }) => (
              <div key={key} className="form-group">
                <label className="form-label" htmlFor={key}>{label}</label>
                <input
                  id={key}
                  type={type}
                  className={`form-input${errors[key] ? " error" : ""}`}
                  value={form[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  data-testid={`checkout-${key}`}
                />
                {errors[key] && <span className="form-error">{errors[key]}</span>}
              </div>
            ))}
            {serverError && (
              <p style={{ color: "var(--color-alert)", fontSize: "0.875rem" }}>
                {serverError}
              </p>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              data-testid="place-order-btn"
              style={{ alignSelf: "flex-start", padding: "12px 28px" }}
            >
              {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
            </button>
          </div>
        </form>

        {/* Summary */}
        <div className="card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>Đơn hàng của bạn</h2>
          {items.map((i) => (
            <div key={i.product.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
              <span>{i.product.name} × {i.quantity}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {formatVND(i.product.price * i.quantity)}
              </span>
            </div>
          ))}
          <hr style={{ border: "none", borderTop: "1px solid var(--color-bg)", margin: "4px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
            <span>Phí ship</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              {shipping === 0 ? "Miễn phí" : formatVND(shipping)}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
            <span>Tổng</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }} data-testid="checkout-total">
              {formatVND(total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
