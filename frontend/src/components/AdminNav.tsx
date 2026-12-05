import { NavLink } from "react-router-dom";

export function AdminNav() {
  return (
    <div
      style={{
        display: "flex",
        gap: "4px",
        marginBottom: "24px",
        borderBottom: "2px solid var(--color-bg)",
        paddingBottom: "0",
      }}
    >
      {[
        { to: "/admin/overview", label: "Tổng quan" },
        { to: "/admin/products", label: "Sản phẩm" },
        { to: "/admin/orders", label: "Đơn hàng" },
      ].map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({
            padding: "8px 20px",
            fontFamily: "'Instrument Sans', sans-serif",
            fontWeight: 600,
            fontSize: "0.9rem",
            textDecoration: "none",
            color: isActive ? "var(--color-midnight)" : "rgba(7,59,76,0.5)",
            borderBottom: isActive
              ? "2px solid var(--color-primary)"
              : "2px solid transparent",
            marginBottom: "-2px",
            transition: "color 0.15s, border-color 0.15s",
          })}
        >
          {label}
        </NavLink>
      ))}
    </div>
  );
}
