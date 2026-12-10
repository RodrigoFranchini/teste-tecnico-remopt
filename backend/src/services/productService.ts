import { Op, col, fn, where, type WhereOptions } from 'sequelize';
import { Product } from '../models';

export type ProductResponse = {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
  /** Caminho da foto relativo à API (ex.: /images/products/arroz.jpg), ou null. */
  imageUrl: string | null;
};

function toProductResponse(product: Product): ProductResponse {
  return {
    id: product.id,
    name: product.name,
    priceCents: product.priceCents,
    stock: product.stock,
    imageUrl: product.imageUrl ?? null,
  };
}

// % e _ são curingas no LIKE: escapados para serem buscados como texto comum.
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Nome contém o texto, sem diferenciar maiúsculas nem acentos. */
function nameContains(search: string): WhereOptions<Product> {
  return where(fn('unaccent', col('name')), {
    [Op.iLike]: fn('unaccent', `%${escapeLike(search)}%`),
  });
}

/** Lista os produtos em ordem de nome; com `search`, só os que contêm o texto no nome. */
export async function listProducts(search?: string): Promise<ProductResponse[]> {
  const products = await Product.findAll({
    where: search ? nameContains(search) : undefined,
    order: [['name', 'ASC'], ['id', 'ASC']],
  });
  return products.map(toProductResponse);
}
