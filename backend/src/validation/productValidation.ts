import { ValidationError } from '../errors/AppError';

export const MAX_SEARCH_LENGTH = 100;

/**
 * Valida o parâmetro `search` de GET /products. Devolve o texto sem espaços nas
 * pontas, ou undefined quando não há busca (ausente ou em branco).
 */
export function parseProductSearch(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new ValidationError('Envie um único texto no parâmetro "search"', { field: 'search' });
  }

  const search = value.trim();
  if (search.length > MAX_SEARCH_LENGTH) {
    throw new ValidationError(`A busca deve ter no máximo ${MAX_SEARCH_LENGTH} caracteres`, {
      field: 'search',
    });
  }
  return search === '' ? undefined : search;
}

export const MAX_NAME_LENGTH = 120;
/** R$ 999.999,99: folga grande e longe do limite do INTEGER do Postgres. */
export const MAX_PRICE_CENTS = 99_999_999;
export const MAX_STOCK = 1_000_000;

export type ProductInput = {
  name: string;
  priceCents: number;
  stock: number;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isIntegerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

/**
 * Valida o corpo de POST /products e PUT /products/:id: nome, preço em centavos e
 * estoque, todos obrigatórios. Outros campos (id, imageUrl...) são ignorados.
 */
export function parseProductInput(body: unknown): ProductInput {
  if (!isPlainObject(body)) {
    throw new ValidationError(
      'O corpo da requisição deve ser um objeto JSON com "name", "priceCents" e "stock"',
    );
  }

  // Espaços repetidos viram um só, para "Arroz  5kg" não virar outro produto.
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  if (name === '') {
    throw new ValidationError('Informe o nome do produto', { field: 'name' });
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(`O nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres`, {
      field: 'name',
    });
  }
  if (!isIntegerBetween(body.priceCents, 1, MAX_PRICE_CENTS)) {
    throw new ValidationError(
      'O preço deve ser um número inteiro de centavos maior que zero (ex.: 1290 para R$ 12,90)',
      { field: 'priceCents' },
    );
  }
  if (!isIntegerBetween(body.stock, 0, MAX_STOCK)) {
    throw new ValidationError(
      `O estoque deve ser um número inteiro entre 0 e ${MAX_STOCK.toLocaleString('pt-BR')}`,
      { field: 'stock' },
    );
  }

  return { name, priceCents: body.priceCents, stock: body.stock };
}

/** Valida o :id da URL (inteiro positivo dentro do INTEGER do Postgres). */
export function parseProductId(raw: string): number {
  const id = /^\d{1,10}$/.test(raw) ? Number(raw) : NaN;
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) {
    throw new ValidationError('O id do produto deve ser um número inteiro positivo', {
      field: 'id',
    });
  }
  return id;
}
