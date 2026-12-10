import request from 'supertest';
import { createApp } from '../src/app';
import { countOrders, insertProducts, resetDatabase, stockById } from './helpers/db';

const app = createApp();

const initialStock = { 1: 10, 2: 5 };

beforeEach(async () => {
  await resetDatabase();
  await insertProducts([
    { name: 'Arroz 5kg', priceCents: 2990, stock: 10 }, // id 1
    { name: 'Café 500g', priceCents: 990, stock: 5 }, // id 2
  ]);
});

afterEach(async () => {
  // Em qualquer erro, nada é gravado e nenhum estoque muda.
  expect(await stockById()).toEqual(initialStock);
  expect(await countOrders()).toEqual({ orders: 0, orderItems: 0 });
});

describe('POST /orders — dados inválidos (400)', () => {
  const invalidBodies: Array<[string, unknown]> = [
    ['carrinho vazio', { items: [] }],
    ['sem items', {}],
    ['items não é lista', { items: 'arroz' }],
    ['corpo é uma lista', [{ productId: 1, quantity: 1 }]],
    ['quantidade zero', { items: [{ productId: 1, quantity: 0 }] }],
    ['quantidade negativa', { items: [{ productId: 1, quantity: -2 }] }],
    ['quantidade decimal', { items: [{ productId: 1, quantity: 1.5 }] }],
    ['quantidade em texto', { items: [{ productId: 1, quantity: '2' }] }],
    ['quantidade ausente', { items: [{ productId: 1 }] }],
    ['productId ausente', { items: [{ quantity: 1 }] }],
    ['productId em texto', { items: [{ productId: '1', quantity: 1 }] }],
    ['productId zero', { items: [{ productId: 0, quantity: 1 }] }],
    ['item não é objeto', { items: [1] }],
    [
      'produto repetido',
      { items: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }] },
    ],
    [
      'um item válido e outro inválido',
      { items: [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 0 }] },
    ],
  ];

  it.each(invalidBodies)('recusa %s', async (_case, body) => {
    const res = await request(app).post('/orders').send(body as object);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(typeof res.body.error.message).toBe('string');
  });

  it('recusa requisição sem corpo', async () => {
    const res = await request(app).post('/orders');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('recusa JSON mal formado', async () => {
    const res = await request(app)
      .post('/orders')
      .set('Content-Type', 'application/json')
      .send('{"items": [');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /orders — produto inexistente (404)', () => {
  it('recusa o carrinho inteiro e informa quais ids não existem', async () => {
    const res = await request(app)
      .post('/orders')
      .send({
        items: [
          { productId: 1, quantity: 1 },
          { productId: 999, quantity: 1 },
          { productId: 1000, quantity: 1 },
        ],
      });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PRODUCT_NOT_FOUND');
    expect(res.body.error.details).toEqual({ productIds: [999, 1000] });
  });
});
