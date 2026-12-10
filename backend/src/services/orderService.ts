import { Transaction } from 'sequelize';
import { sequelize } from '../db/sequelize';
import {
  InsufficientStockError,
  ProductNotFoundError,
  type StockShortage,
} from '../errors/AppError';
import { Order, OrderItem, Product } from '../models';
import type { CreateOrderInput, OrderItemInput } from '../validation/orderValidation';

export type OrderItemResponse = {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
};

export type OrderResponse = {
  id: number;
  createdAt: Date;
  totalCents: number;
  items: OrderItemResponse[];
};

/** Um item do pedido já resolvido com o produto (travado) vindo do banco. */
type OrderLine = {
  product: Product;
  quantity: number;
};

function ensureAllProductsExist(items: OrderItemInput[], productsById: Map<number, Product>): void {
  const missingIds = items
    .map((item) => item.productId)
    .filter((productId) => !productsById.has(productId));

  if (missingIds.length > 0) throw new ProductNotFoundError(missingIds);
}

function ensureEnoughStock(lines: OrderLine[]): void {
  const shortages: StockShortage[] = lines
    .filter(({ product, quantity }) => product.stock < quantity)
    .map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      available: product.stock,
      requested: quantity,
    }));

  if (shortages.length > 0) throw new InsufficientStockError(shortages);
}

// Contas sempre em centavos inteiros: sem ponto flutuante envolvido.
function toItemResponse(
  productId: number,
  productName: string,
  quantity: number,
  unitPriceCents: number,
): OrderItemResponse {
  return {
    productId,
    productName,
    quantity,
    unitPriceCents,
    subtotalCents: unitPriceCents * quantity,
  };
}

function sumSubtotals(items: OrderItemResponse[]): number {
  return items.reduce((total, item) => total + item.subtotalCents, 0);
}

/**
 * Cria o pedido "tudo ou nada": numa única transação, trava os produtos
 * (SELECT ... FOR UPDATE, em ordem de id para evitar deadlock), confere existência
 * e estoque, grava pedido e itens com o preço do banco e baixa o estoque.
 * Qualquer erro desfaz a transação inteira.
 */
export async function createOrder(input: CreateOrderInput): Promise<OrderResponse> {
  return sequelize.transaction(async (transaction) => {
    const products = await Product.findAll({
      where: { id: input.items.map((item) => item.productId) },
      order: [['id', 'ASC']],
      lock: Transaction.LOCK.UPDATE,
      transaction,
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    ensureAllProductsExist(input.items, productsById);
    const lines: OrderLine[] = input.items.map((item) => ({
      product: productsById.get(item.productId)!,
      quantity: item.quantity,
    }));
    ensureEnoughStock(lines);

    const items = lines.map(({ product, quantity }) =>
      toItemResponse(product.id, product.name, quantity, product.priceCents),
    );
    const order = await Order.create({ totalCents: sumSubtotals(items) }, { transaction });

    await OrderItem.bulkCreate(
      items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
      { transaction },
    );
    for (const { product, quantity } of lines) {
      await product.decrement('stock', { by: quantity, transaction });
    }

    return { id: order.id, createdAt: order.createdAt, totalCents: order.totalCents, items };
  });
}

function toOrderResponse(order: Order): OrderResponse {
  const items = (order.items ?? []).map((item) =>
    toItemResponse(item.productId, item.product?.name ?? '', item.quantity, item.unitPriceCents),
  );
  return { id: order.id, createdAt: order.createdAt, totalCents: order.totalCents, items };
}

/** Histórico de compras, da mais recente para a mais antiga. */
export async function listOrders(): Promise<OrderResponse[]> {
  const orders = await Order.findAll({
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }],
      },
    ],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
      [{ model: OrderItem, as: 'items' }, 'id', 'ASC'],
    ],
  });
  return orders.map(toOrderResponse);
}
