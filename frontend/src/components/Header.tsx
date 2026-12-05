import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/header.css";

export function Header() {
  const { totalUnits } = useCart();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          Take Ownership
        </Link>
        <nav className="header-nav">
          <Link to="/" className="nav-link">
            Cửa hàng
          </Link>
          <Link to="/order-lookup" className="nav-link">
            Tra cứu đơn
          </Link>
          <Link to="/admin/overview" className="nav-link">
            Quản trị
          </Link>
          <Link to="/cart" className="nav-link cart-link" data-testid="cart-nav-link">
            Giỏ hàng
            <span className="cart-badge" data-testid="cart-badge">
              {totalUnits}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
