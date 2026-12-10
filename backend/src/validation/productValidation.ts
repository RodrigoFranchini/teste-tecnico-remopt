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
