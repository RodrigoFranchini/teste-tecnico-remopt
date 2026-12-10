import { Product } from '../models';

// Preços em centavos. Dois produtos começam esgotados (estoque 0).
export const seedProducts = [
  { name: 'Arroz 5kg', priceCents: 2990, stock: 15 },
  { name: 'Azeite 500ml', priceCents: 3450, stock: 0 },
  { name: 'Banana prata (dúzia)', priceCents: 899, stock: 30 },
  { name: 'Café 500g', priceCents: 1890, stock: 8 },
  { name: 'Chocolate 90g', priceCents: 649, stock: 40 },
  { name: 'Detergente 500ml', priceCents: 279, stock: 50 },
  { name: 'Feijão carioca 1kg', priceCents: 849, stock: 20 },
  { name: 'Leite integral 1L', priceCents: 549, stock: 3 },
  { name: 'Macarrão espaguete 500g', priceCents: 459, stock: 25 },
  { name: 'Ovos (dúzia)', priceCents: 1290, stock: 0 },
  { name: 'Pão de forma', priceCents: 799, stock: 10 },
  { name: 'Queijo muçarela 200g', priceCents: 1599, stock: 5 },
];

/** Insere os produtos de exemplo apenas se a tabela estiver vazia (idempotente). */
export async function seedIfEmpty(): Promise<void> {
  const count = await Product.count();
  if (count > 0) return;

  await Product.bulkCreate(seedProducts);
}
