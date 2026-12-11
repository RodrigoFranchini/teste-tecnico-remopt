/** Product as returned by `GET /products`. Money is always in integer cents. */
export interface Product {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
  /**
   * Path of the product photo relative to the API base (e.g.
   * `/images/products/arroz.jpg`), or null when there is none. Older API
   * versions omit the field, so it may also be missing.
   */
  imageUrl?: string | null;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
}

/** Order as returned by `POST /orders` and `GET /orders`. */
export interface Order {
  id: number;
  createdAt: string;
  totalCents: number;
  items: OrderItem[];
}

/** Body of `POST /orders`. Prices are never sent: the backend computes them. */
export interface CreateOrderInput {
  items: Array<{ productId: number; quantity: number }>;
}

/** Body of `POST /products` and `PUT /products/:id` (admin). */
export interface ProductInput {
  name: string;
  priceCents: number;
  stock: number;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_NAME_TAKEN"
  | "INSUFFICIENT_STOCK"
  | "NETWORK_ERROR"
  | (string & {});

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: unknown;
  };
}
