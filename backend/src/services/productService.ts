import { Product } from '../models';

export type ProductResponse = {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
};

function toProductResponse(product: Product): ProductResponse {
  return {
    id: product.id,
    name: product.name,
    priceCents: product.priceCents,
    stock: product.stock,
  };
}

export async function listProducts(): Promise<ProductResponse[]> {
  const products = await Product.findAll({ order: [['name', 'ASC'], ['id', 'ASC']] });
  return products.map(toProductResponse);
}
