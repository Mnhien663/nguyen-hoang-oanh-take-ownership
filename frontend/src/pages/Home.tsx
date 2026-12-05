import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, Product } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { formatVND } from "../utils/money";

const CATEGORIES: { value: string; label: string }[] = [
  { value: "", label: "Tất cả danh mục" },
  { value: "laptop", label: "Laptop" },
  { value: "dien-thoai", label: "Điện thoại" },
  { value: "may-tinh-bang", label: "Máy tính bảng" },
  { value: "phu-kien", label: "Phụ kiện" },
];

const GRADES: { value: string; label: string }[] = [
  { value: "", label: "Tất cả tình trạng" },
  { value: "A", label: "A — Like new" },
  { value: "B", label: "B — Light wear" },
  { value: "C", label: "C — Visible wear" },
  { value: "Parts", label: "Parts — For parts" },
];

const SORTS: { value: string; label: string }[] = [
  { value: "", label: "Mặc định" },
  { value: "price_asc", label: "Giá thấp đến cao" },
  { value: "price_desc", label: "Giá cao đến thấp" },
];

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");
  const [sort, setSort] = useState("");

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !category || p.category === category;
    const matchGrade = !grade || p.grade === grade;
    return matchSearch && matchCategory && matchGrade;
  });

  const sorted = sort === ""
    ? filtered
    : [...filtered].sort((a, b) =>
      sort === "price_asc" ? a.price - b.price : b.price - a.price
    );

  return (
    <div className="page-content">
      <h1 className="page-title">Thiết bị đã qua sử dụng</h1>

      {/* Filters */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
        <input
          className="form-input"
          style={{ maxWidth: "280px" }}
          type="search"
          placeholder="Tìm theo tên sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="search-input"
        />
        <select
          className="form-input"
          style={{ maxWidth: "200px" }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          data-testid="filter-category"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          className="form-input"
          style={{ maxWidth: "200px" }}
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          data-testid="filter-grade"
        >
          {GRADES.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
        <select
          className="form-input"
          style={{ maxWidth: "200px" }}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          data-testid="sort-select"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <p style={{ color: "var(--color-midnight)", opacity: 0.6 }}>Đang tải...</p>
      )}

      {!loading && filtered.length === 0 && (
        <p style={{ color: "var(--color-midnight)", opacity: 0.6 }}>
          Không có sản phẩm phù hợp.
        </p>
      )}

      {/* Product grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {sorted.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
            data-testid={`product-card-${p.id}`}
          >
            <div
              className="card"
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                transition: "box-shadow 0.2s",
                boxShadow: "0 1px 4px rgba(7,59,76,0.07)",
              }}
              onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow =
                "0 4px 16px rgba(7,59,76,0.13)")
              }
              onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow =
                "0 1px 4px rgba(7,59,76,0.07)")
              }
            >
              {/* Image */}
              <div
                style={{
                  height: "180px",
                  background: "#F0F4F5",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {p.image ? (
                  <img
                    src={`/${p.image}`}
                    alt={p.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    loading="lazy"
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
                      fontSize: "0.85rem",
                    }}
                  >
                    Không có ảnh
                  </div>
                )}
                {p.stock === 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: "rgba(255,255,255,0.75)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span className="badge-sold-out" data-testid={`sold-out-${p.id}`}>
                      Sold out
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div
                style={{
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <GradeBadge grade={p.grade} />
                  {p.battery !== null && (
                    <BatteryBar value={p.battery} showBar={false} />
                  )}
                </div>
                <h2
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    color: "var(--color-midnight)",
                    lineHeight: 1.4,
                  }}
                >
                  {p.name}
                </h2>
                <p
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: "var(--color-midnight)",
                    marginTop: "auto",
                  }}
                  data-testid={`price-${p.id}`}
                >
                  {formatVND(p.price)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
