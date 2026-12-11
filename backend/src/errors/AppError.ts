export type ErrorDetails = Record<string, unknown>;

/** Erro de domínio que já sabe qual status HTTP e código devolver. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: ErrorDetails) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class ProductNotFoundError extends AppError {
  constructor(productIds: number[]) {
    const label = productIds.length === 1 ? 'Produto não encontrado' : 'Produtos não encontrados';
    super(404, 'PRODUCT_NOT_FOUND', `${label}: ${productIds.join(', ')}`, { productIds });
  }
}

export class ProductNameTakenError extends AppError {
  constructor(name: string) {
    super(409, 'PRODUCT_NAME_TAKEN', `Já existe um produto chamado "${name}"`, { field: 'name' });
  }
}

export type StockShortage = {
  productId: number;
  name: string;
  available: number;
  requested: number;
};

export class InsufficientStockError extends AppError {
  constructor(products: StockShortage[]) {
    const list = products
      .map((p) => `${p.name} (disponível: ${p.available}, solicitado: ${p.requested})`)
      .join('; ');
    super(409, 'INSUFFICIENT_STOCK', `Estoque insuficiente para: ${list}`, { products });
  }
}
