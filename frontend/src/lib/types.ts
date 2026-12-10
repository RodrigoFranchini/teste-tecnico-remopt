/** Product as returned by `GET /products`. Money is always in integer cents. */
export interface Product {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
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

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "PRODUCT_NOT_FOUND"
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
