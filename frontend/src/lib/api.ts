import type {
  ApiErrorBody,
  ApiErrorCode,
  CreateOrderInput,
  Order,
  Product,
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
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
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
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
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

  createOrder(input: CreateOrderInput): Promise<Order> {
    return request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
