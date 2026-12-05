import { useEffect, useState } from "react";
import { getOrders, getProducts } from "../api";
import type { Order, Product } from "../api";
import { AdminNav } from "../components/AdminNav";
import { formatVND } from "../utils/money";

export function AdminOverview() {
  const [data, setData] = useState<{
    orders: Order[];
    products: Product[];
  } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([getOrders(), getProducts()])
      .then(([orders, products]) => setData({ orders, products }))
      .catch(() => setError(true));
  }, []);

  const orders = data?.orders ?? [];
  const revenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);
  const lowStock = (data?.products ?? [])
    .filter((product) => product.stock <= 3)
    .sort((a, b) => a.stock - b.stock);

  return (
    <div className="page-content">
      <AdminNav />
      <h1 className="page-title">Tổng quan</h1>

      {error && <p role="alert">Không tải được dữ liệu tổng quan.</p>}
      {!data && !error && <p>Đang tải...</p>}

      {data && (
        <>
          <div className="card" style={{ padding: 24, marginBottom: 20 }}>
            <p>Doanh thu: <strong>{formatVND(revenue)}</strong></p>
            <p>Số đơn hàng: <strong>{orders.length}</strong></p>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h2>Sản phẩm sắp hết hàng ({lowStock.length})</h2>
            {lowStock.length === 0 ? (
              <p>Không có sản phẩm nào tồn kho từ 0 đến 3 chiếc.</p>
            ) : (
              <ul style={{ paddingLeft: 24 }}>
                {lowStock.map((product) => (
                  <li key={product.id}>
                    {product.name} — {product.stock} chiếc
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}