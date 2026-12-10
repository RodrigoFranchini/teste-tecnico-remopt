import { ValidationError } from '../errors/AppError';

export type OrderItemInput = {
  productId: number;
  quantity: number;
};

export type CreateOrderInput = {
  items: OrderItemInput[];
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function parseItem(raw: unknown, index: number): OrderItemInput {
  const field = `items[${index}]`;

  if (!isPlainObject(raw)) {
    throw new ValidationError(`O item ${index + 1} do carrinho é inválido`, { field });
  }
  if (!isPositiveInteger(raw.productId)) {
    throw new ValidationError(`O item ${index + 1} tem um productId inválido`, {
      field: `${field}.productId`,
    });
  }
  if (!isPositiveInteger(raw.quantity)) {
    throw new ValidationError(
      `A quantidade do item ${index + 1} deve ser um número inteiro maior que zero`,
      { field: `${field}.quantity` },
    );
  }

  // Só productId e quantity são aproveitados; qualquer preço enviado é ignorado.
  return { productId: raw.productId, quantity: raw.quantity };
}

function ensureNoDuplicates(items: OrderItemInput[]): void {
  const seen = new Set<number>();
  const duplicated = new Set<number>();

  for (const { productId } of items) {
    if (seen.has(productId)) duplicated.add(productId);
    seen.add(productId);
  }

  if (duplicated.size > 0) {
    const productIds = [...duplicated];
    throw new ValidationError(`Produto repetido no carrinho: ${productIds.join(', ')}`, {
      productIds,
    });
  }
}

/** Valida o corpo de POST /orders e devolve apenas os campos usados. */
export function parseCreateOrderInput(body: unknown): CreateOrderInput {
  if (!isPlainObject(body)) {
    throw new ValidationError('O corpo da requisição deve ser um objeto JSON com "items"');
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ValidationError('O carrinho está vazio: envie ao menos um item em "items"', {
      field: 'items',
    });
  }

  const items = body.items.map(parseItem);
  ensureNoDuplicates(items);
  return { items };
}
