import request from 'supertest';
import { createApp } from '../src/app';
import { countOrders, insertProducts, resetDatabase, stockById } from './helpers/db';

const app = createApp();

const initialStock = { 1: 10, 2: 2, 3: 0 };

beforeEach(async () => {
  await resetDatabase();
  await insertProducts([
    { name: 'Arroz 5kg', priceCents: 2990, stock: 10 }, // id 1
    { name: 'Café 500g', priceCents: 990, stock: 2 }, // id 2
    { name: 'Azeite 500ml', priceCents: 3450, stock: 0 }, // id 3
  ]);
});

async function expectNothingChanged(): Promise<void> {
  expect(await stockById()).toEqual(initialStock);
  expect(await countOrders()).toEqual({ orders: 0, orderItems: 0 });
}

describe('POST /orders — falta de estoque', () => {
  it('recusa o carrinho inteiro (409) quando um dos itens não tem estoque e não altera nada', async () => {
    const res = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 3 }, { productId: 2, quantity: 5 }] });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');
    expect(res.body.error.message).toBe(
      'Estoque insuficiente para: Café 500g (disponível: 2, solicitado: 5)',
    );
    expect(res.body.error.details.products).toEqual([
      { productId: 2, name: 'Café 500g', available: 2, requested: 5 },
    ]);

    await expectNothingChanged();
  });

  it('lista todos os produtos sem estoque suficiente na mensagem', async () => {
    const res = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 3, quantity: 1 }, { productId: 2, quantity: 3 }] });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toContain('Azeite 500ml (disponível: 0, solicitado: 1)');
    expect(res.body.error.message).toContain('Café 500g (disponível: 2, solicitado: 3)');
    expect(res.body.error.details.products).toHaveLength(2);

    await expectNothingChanged();
  });
});

describe('POST /orders — compras simultâneas', () => {
  it('vende o último item para só uma de duas compras simultâneas', async () => {
    await resetDatabase();
    await insertProducts([{ name: 'Último pacote de café', priceCents: 990, stock: 1 }]);

    const buy = () => request(app).post('/orders').send({ items: [{ productId: 1, quantity: 1 }] });
    const responses = await Promise.all([buy(), buy()]);

    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409]);
    expect(await stockById()).toEqual({ 1: 0 });
    expect(await countOrders()).toEqual({ orders: 1, orderItems: 1 });
  });

  it('com muitas compras simultâneas, vende exatamente o estoque e nunca fica negativo', async () => {
    await resetDatabase();
    await insertProducts([{ name: 'Café 500g', priceCents: 990, stock: 3 }]);

    const buy = () => request(app).post('/orders').send({ items: [{ productId: 1, quantity: 1 }] });
    const responses = await Promise.all(Array.from({ length: 10 }, buy));

    const created = responses.filter((r) => r.status === 201).length;
    const refused = responses.filter((r) => r.status === 409).length;
    expect([created, refused]).toEqual([3, 7]);
    expect(await stockById()).toEqual({ 1: 0 });
    expect(await countOrders()).toEqual({ orders: 3, orderItems: 3 });
  });
});
