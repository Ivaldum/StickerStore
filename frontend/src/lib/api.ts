import axios from "axios";
import type {
  Product,
  ProductsResponse,
  Category,
  CheckoutPayload,
  CheckoutResponse,
  Order,
} from "./types.ts";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

// Adjuntar JWT del admin en cada request si existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Catálogo público ──────────────────────────────────────────────────────────
export const getProducts = (params?: Record<string, unknown>): Promise<ProductsResponse> =>
  api.get("/products", { params }).then((r) => r.data);

export const getProduct = (id: string): Promise<Product> =>
  api.get(`/products/${id}`).then((r) => r.data);

export const getCategories = (): Promise<Category[]> =>
  api.get("/categories").then((r) => r.data);

// ── Checkout ─────────────────────────────────────────────────────────────────
export const createCheckout = (payload: CheckoutPayload): Promise<CheckoutResponse> =>
  api.post("/checkout", payload).then((r) => r.data);

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminLogin = (email: string, password: string): Promise<{ token: string }> =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

export const adminGetProducts = (): Promise<Product[]> =>
  api.get("/admin/products").then((r) => r.data);

export const adminCreateProduct = (data: Partial<Product>): Promise<Product> =>
  api.post("/admin/products", data).then((r) => r.data);

export const adminUpdateProduct = (id: string, data: Partial<Product>): Promise<Product> =>
  api.put(`/admin/products/${id}`, data).then((r) => r.data);

export const adminDeleteProduct = (id: string): Promise<{ message: string }> =>
  api.delete(`/admin/products/${id}`).then((r) => r.data);

export const adminGetCategories = (): Promise<Category[]> =>
  api.get("/admin/categories").then((r) => r.data);

export const adminCreateCategory = (data: Pick<Category, "name" | "slug">): Promise<Category> =>
  api.post("/admin/categories", data).then((r) => r.data);

export const adminUpdateCategory = (id: string, data: Partial<Category>): Promise<Category> =>
  api.put(`/admin/categories/${id}`, data).then((r) => r.data);

export const adminGetOrders = (): Promise<Order[]> =>
  api.get("/admin/orders").then((r) => r.data);

export const uploadImage = (file: File): Promise<{ url: string; path: string }> => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/admin/upload/image", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);
};

export const uploadFile = (file: File): Promise<{ path: string; name: string }> => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/admin/upload/file", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);
};

export default api;
