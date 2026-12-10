import request from 'supertest';
import { createApp } from '../src/app';
import { Order, OrderItem } from '../src/models';
import { countOrders, insertProducts, resetDatabase, stockById } from './helpers/db';

const app = createApp();

beforeEach(async () => {
  await resetDatabase();
  await insertProducts([
    { name: 'Arroz 5kg', priceCents: 2990, stock: 10 }, // id 1
    { name: 'Café 500g', priceCents: 990, stock: 5 }, // id 2
    { name: 'Azeite 500ml', priceCents: 3450, stock: 7 }, // id 3
  ]);
});

describe('POST /orders — compra com sucesso', () => {
  it('cria o pedido com preços do banco, total em centavos e baixa o estoque', async () => {
    const res = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }] });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 1,
      createdAt: expect.any(String),
      totalCents: 6970,
      items: [
        { productId: 1, productName: 'Arroz 5kg', quantity: 2, unitPriceCents: 2990, subtotalCents: 5980 },
        { productId: 2, productName: 'Café 500g', quantity: 1, unitPriceCents: 990, subtotalCents: 990 },
      ],
    });

    // Estoque baixou só nos produtos comprados.
    expect(await stockById()).toEqual({ 1: 8, 2: 4, 3: 7 });

    // Pedido e itens gravados no banco.
    const order = await Order.findByPk(res.body.id);
    expect(order?.totalCents).toBe(6970);
    const items = await OrderItem.findAll({ where: { orderId: res.body.id }, order: [['id', 'ASC']] });
    expect(items.map((i) => [i.productId, i.quantity, i.unitPriceCents])).toEqual([
      [1, 2, 2990],
      [2, 1, 990],
    ]);
  });

  it('permite comprar exatamente todo o estoque disponível', async () => {
    const res = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 2, quantity: 5 }] });

    expect(res.status).toBe(201);
    expect((await stockById())[2]).toBe(0);
  });

  it('ignora qualquer preço enviado pelo cliente', async () => {
    const res = await request(app)
      .post('/orders')
      .send({
        totalCents: 1,
        items: [{ productId: 1, quantity: 1, unitPriceCents: 1, priceCents: 1 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.totalCents).toBe(2990);
    expect(res.body.items[0].unitPriceCents).toBe(2990);
  });
});

describe('POST /orders — soma em centavos', () => {
  it('soma 0,10 + 0,20 sem erro de arredondamento (10 + 20 = 30 centavos)', async () => {
    await resetDatabase();
    await insertProducts([
      { name: 'Bala', priceCents: 10, stock: 5 },
      { name: 'Chiclete', priceCents: 20, stock: 5 },
    ]);

    const res = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 1 }] });

    expect(res.status).toBe(201);
    expect(res.body.totalCents).toBe(30);
    expect(await countOrders()).toEqual({ orders: 1, orderItems: 2 });
  });
});
