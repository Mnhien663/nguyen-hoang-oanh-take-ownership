import axios from "axios";

const api = axios.create({ baseURL: "" });

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
}

export interface OrderLineIn {
  product_id: string;
  quantity: number;
}

export interface OrderIn {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: OrderLineIn[];
}

export interface OrderLineOut {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  lines: OrderLineOut[];
}

export const getProducts = (): Promise<Product[]> =>
  api.get<Product[]>("/api/products").then((r) => r.data);

export const getProduct = (id: string): Promise<Product> =>
  api.get<Product>(`/api/products/${id}`).then((r) => r.data);

export const createProduct = (data: Omit<Product, "id">): Promise<Product> =>
  api.post<Product>("/api/products", data).then((r) => r.data);

export const updateProduct = (
  id: string,
  data: Omit<Product, "id">
): Promise<Product> =>
  api.put<Product>(`/api/products/${id}`, data).then((r) => r.data);

export const placeOrder = (data: OrderIn): Promise<Order> =>
  api.post<Order>("/api/orders", data).then((r) => r.data);

export const getOrders = (): Promise<Order[]> =>
  api.get<Order[]>("/api/orders").then((r) => r.data);

export async function cancelOrder(id: number): Promise<void> {
  await api.patch(`/api/orders/${id}/cancel`);
}

export interface OrderLookupResult {
  order_code: string;
  status: string;
}

export async function lookupOrders(phone: string): Promise<OrderLookupResult[]> {
  const response = await api.get<OrderLookupResult[]>("/api/orders/lookup", {
    params: { phone },
  });
  return response.data;
}