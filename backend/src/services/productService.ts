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

export async function listProducts(): Promise<ProductResponse[]> {
  const products = await Product.findAll({ order: [['name', 'ASC'], ['id', 'ASC']] });
  return products.map(toProductResponse);
}
