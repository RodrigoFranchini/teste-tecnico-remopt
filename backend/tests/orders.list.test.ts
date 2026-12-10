import request from 'supertest';
import { createApp } from '../src/app';
import { insertProducts, resetDatabase } from './helpers/db';

const app = createApp();

beforeEach(async () => {
  await resetDatabase();
  await insertProducts([
    { name: 'Arroz 5kg', priceCents: 2990, stock: 10 }, // id 1
    { name: 'Café 500g', priceCents: 990, stock: 5 }, // id 2
  ]);
});

describe('GET /orders', () => {
  it('devolve lista vazia quando não há compras', async () => {
    const res = await request(app).get('/orders');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('lista as compras da mais recente para a mais antiga, com itens e nome do produto', async () => {
    const first = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 1, quantity: 1 }] });
    const second = await request(app)
      .post('/orders')
      .send({ items: [{ productId: 2, quantity: 2 }, { productId: 1, quantity: 1 }] });

    const res = await request(app).get('/orders');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([second.body, first.body]);
    expect(res.body[0]).toEqual({
      id: 2,
      createdAt: expect.any(String),
      totalCents: 4970,
      items: [
        { productId: 2, productName: 'Café 500g', quantity: 2, unitPriceCents: 990, subtotalCents: 1980 },
        { productId: 1, productName: 'Arroz 5kg', quantity: 1, unitPriceCents: 2990, subtotalCents: 2990 },
      ],
    });
  });
});
