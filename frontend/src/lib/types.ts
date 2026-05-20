// ── Modelos del dominio ───────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  _count?: { products: number };
}

export interface Product {
  id: string;
  title: string;
  description: string;
  priceArs: number; // en centavos
  categoryId: string;
  category: Pick<Category, "id" | "name" | "slug">;
  previewImageUrl: string;
  filePath: string;
  active: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  priceAtPurchase: number;
  product: Pick<Product, "id" | "title" | "previewImageUrl">;
}

export interface Order {
  id: string;
  buyerEmail: string;
  buyerName: string;
  mpPaymentId: string | null;
  mpStatus: string;
  totalArs: number;
  items: OrderItem[];
  createdAt: string;
}

// ── Respuestas de la API ──────────────────────────────────────────────────────

export interface ProductsResponse {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ── Carrito ───────────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product;
}

// ── Checkout ──────────────────────────────────────────────────────────────────

export interface CheckoutPayload {
  buyer: { name: string; email: string };
  cart: Array<{ productId: string }>;
}

export interface CheckoutResponse {
  init_point: string;
  sandbox_init_point: string;
}
