import { sequelize } from '../../src/db/sequelize';
import { Order, OrderItem, Product } from '../../src/models';

export type ProductFixture = {
  name: string;
  priceCents: number;
  stock: number;
  imageUrl?: string | null;
};

/** Esvazia as tabelas e reinicia os ids, deixando o banco limpo para cada teste. */
export async function resetDatabase(): Promise<void> {
  await sequelize.query(
    'TRUNCATE TABLE order_items, orders, products RESTART IDENTITY CASCADE',
  );
}

export async function insertProducts(fixtures: ProductFixture[]): Promise<Product[]> {
  return Product.bulkCreate(fixtures, { returning: true });
}

export async function stockById(): Promise<Record<number, number>> {
  const products = await Product.findAll({ order: [['id', 'ASC']] });
  return Object.fromEntries(products.map((p) => [p.id, p.stock]));
}

export async function countOrders(): Promise<{ orders: number; orderItems: number }> {
  return { orders: await Order.count(), orderItems: await OrderItem.count() };
}
