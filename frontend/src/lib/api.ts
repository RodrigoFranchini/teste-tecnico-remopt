import type {
  ApiErrorBody,
  ApiErrorCode,
  CreateOrderInput,
  Order,
  Product,
  ProductInput,
} from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

const NETWORK_ERROR_MESSAGE =
  "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";
const UNKNOWN_ERROR_MESSAGE =
  "Ocorreu um erro inesperado. Tente novamente em instantes.";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(
    code: ApiErrorCode,
    message: string,
    status: number,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }
  const error = (value as { error: unknown }).error;
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as { message?: unknown }).message === "string"
  );
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        // Only JSON bodies; a FormData upload needs the browser's multipart boundary.
        ...(typeof init?.body === "string" ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("NETWORK_ERROR", NETWORK_ERROR_MESSAGE, 0);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (isApiErrorBody(body)) {
      throw new ApiError(
        body.error.code,
        body.error.message,
        response.status,
        body.error.details,
      );
    }
    throw new ApiError("UNKNOWN_ERROR", UNKNOWN_ERROR_MESSAGE, response.status);
  }

  return body as T;
}

/**
 * Turns a photo path returned by the API (relative to its base, e.g.
 * `/images/products/arroz.jpg`) into an absolute URL. Returns null when there
 * is no photo.
 */
export function resolveImageUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }
  // Absolute URLs and local previews (blob:) are used as they are.
  if (/^(https?:\/\/|blob:)/i.test(path)) {
    return path;
  }
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** The form field an API validation error points at (`details.field`), if any. */
export function getErrorField(error: unknown): string | undefined {
  if (!(error instanceof ApiError) || typeof error.details !== "object" || !error.details) {
    return undefined;
  }
  const field = (error.details as { field?: unknown }).field;
  return typeof field === "string" ? field : undefined;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : UNKNOWN_ERROR_MESSAGE;
}

export const api = {
  /** Lists products; with `search`, only those whose name contains it (accents ignored). */
  getProducts(search?: string): Promise<Product[]> {
    const query = search ? `?${new URLSearchParams({ search })}` : "";
    return request<Product[]>(`/products${query}`);
  },

  getOrders(): Promise<Order[]> {
    return request<Order[]>("/orders");
  },

  createProduct(input: ProductInput): Promise<Product> {
    return request<Product>("/products", { method: "POST", body: JSON.stringify(input) });
  },

  updateProduct(id: number, input: ProductInput): Promise<Product> {
    return request<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(input) });
  },

  uploadProductImage(id: number, file: File): Promise<Product> {
    const body = new FormData();
    body.append("image", file);
    return request<Product>(`/products/${id}/image`, { method: "PUT", body });
  },

  createOrder(input: CreateOrderInput): Promise<Order> {
    return request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
