import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { formatVND } from "../utils/money";
import { AdminNav } from "../components/AdminNav";

const EMPTY_FORM: Omit<Product, "id"> = {
  name: "",
  category: "laptop",
  grade: "A",
  battery: null,
  price: 0,
  stock: 0,
  description: "",
  image: null,
};

const GRADES = ["A", "B", "C", "Parts"];
const CATEGORIES = [
  { value: "laptop", label: "Laptop" },
  { value: "dien-thoai", label: "Điện thoại" },
  { value: "may-tinh-bang", label: "Máy tính bảng" },
  { value: "phu-kien", label: "Phụ kiện" },
];

const ACCESSORY_CATEGORY = "phu-kien";

const SEED_IMAGES = [
  "images/macbook-air-m1.jpg",
  "images/thinkpad-t14.jpg",
  "images/dell-xps-13.jpg",
  "images/iphone-13-pro.jpg",
  "images/pixel-6.jpg",
  "images/fairphone-4.jpg",
  "images/ipad-9th-generation.jpg",
  "images/galaxy-tab-s8-ultra.jpg",
  "images/usb-c-charger-20w.jpg",
  "images/airpods-pro.jpg",
];

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Product, "id">>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    reload();
  }, []);

  function reload() {
    getProducts().then(setProducts);
  }

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery,
      price: p.price,
      stock: p.stock,
      description: p.description ?? "",
      image: p.image,
    });
    setError("");
    setShowModal(true);
  }

  function handleChange(field: keyof Omit<Product, "id">, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError("Tên sản phẩm không được trống."); return; }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        battery: form.category === ACCESSORY_CATEGORY ? null : (form.battery ?? null),
        image: form.image || null,
        description: form.description || null,
      };
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      setShowModal(false);
      reload();
    } catch {
      setError("Có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  const isAccessory = form.category === ACCESSORY_CATEGORY;

  return (
    <div className="page-content">
      <AdminNav />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Quản lý sản phẩm</h1>        <button className="btn btn-primary" onClick={openAdd} data-testid="add-product-btn">
          + Thêm sản phẩm
        </button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Danh mục</th>
              <th>Grade</th>
              <th>Pin</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} data-testid={`product-row-${p.id}`}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{CATEGORIES.find((c) => c.value === p.category)?.label ?? p.category}</td>
                <td><GradeBadge grade={p.grade} /></td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {p.battery !== null ? `${p.battery}%` : "—"}
                </td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatVND(p.price)}</td>
                <td style={{ fontFamily: "'JetBrains Mono', monospace" }}>{p.stock}</td>
                <td>
                  <button
                    className="btn btn-ghost"
                    style={{ fontSize: "0.8rem", padding: "6px 12px" }}
                    onClick={() => openEdit(p)}
                    data-testid={`edit-product-${p.id}`}
                  >
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed", inset: 0,
            background: "rgba(7,59,76,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div
            className="card"
            style={{ width: "100%", maxWidth: "520px", padding: "32px", maxHeight: "90vh", overflowY: "auto" }}
          >
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "24px" }}>
              {editingId ? "Sửa sản phẩm" : "Thêm sản phẩm"}
            </h2>
            <form onSubmit={handleSave} data-testid="product-form">
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Tên sản phẩm</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    data-testid="product-name-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Danh mục</label>
                  <select
                    className="form-input"
                    value={form.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    data-testid="product-category-select"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Grade</label>
                  <select
                    className="form-input"
                    value={form.grade}
                    onChange={(e) => handleChange("grade", e.target.value)}
                    data-testid="product-grade-select"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                {!isAccessory && (
                  <div className="form-group">
                    <label className="form-label">Pin (%)</label>
                    <input
                      type="number"
                      className="form-input"
                      min={0} max={100}
                      value={form.battery ?? ""}
                      onChange={(e) =>
                        handleChange("battery", e.target.value === "" ? null : Number(e.target.value))
                      }
                      data-testid="product-battery-input"
                    />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Giá (VND)</label>
                  <input
                    type="number"
                    className="form-input"
                    min={0}
                    value={form.price}
                    onChange={(e) => handleChange("price", Number(e.target.value))}
                    data-testid="product-price-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tồn kho</label>
                  <input
                    type="number"
                    className="form-input"
                    min={0}
                    value={form.stock}
                    onChange={(e) => handleChange("stock", Number(e.target.value))}
                    data-testid="product-stock-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mô tả</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    value={form.description ?? ""}
                    onChange={(e) => handleChange("description", e.target.value)}
                    data-testid="product-desc-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ảnh (tùy chọn)</label>
                  <select
                    className="form-input"
                    value={form.image ?? ""}
                    onChange={(e) => handleChange("image", e.target.value || null)}
                    data-testid="product-image-select"
                  >
                    <option value="">Không chọn ảnh</option>
                    {SEED_IMAGES.map((img) => (
                      <option key={img} value={img}>{img.replace("images/", "")}</option>
                    ))}
                  </select>
                </div>
                {error && <p style={{ color: "var(--color-alert)", fontSize: "0.875rem" }}>{error}</p>}
                <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "8px" }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowModal(false)}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                    data-testid="product-save-btn"
                  >
                    {saving ? "Đang lưu..." : "Lưu"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
