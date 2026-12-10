import request from 'supertest';
import { createApp } from '../src/app';
import { insertProducts, resetDatabase } from './helpers/db';

const app = createApp();

beforeEach(async () => {
  await resetDatabase();
});

describe('GET /health', () => {
  it('responde 200 com status ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('GET /products', () => {
  it('lista os produtos em ordem de nome, com preço em centavos', async () => {
    await insertProducts([
      { name: 'Café 500g', priceCents: 990, stock: 4 },
      { name: 'Arroz 5kg', priceCents: 2990, stock: 15 },
      { name: 'Azeite 500ml', priceCents: 3450, stock: 0 },
    ]);

    const res = await request(app).get('/products');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: 2, name: 'Arroz 5kg', priceCents: 2990, stock: 15, imageUrl: null },
      { id: 3, name: 'Azeite 500ml', priceCents: 3450, stock: 0, imageUrl: null },
      { id: 1, name: 'Café 500g', priceCents: 990, stock: 4, imageUrl: null },
    ]);
  });

  it('devolve lista vazia quando não há produtos', async () => {
    const res = await request(app).get('/products');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('fotos dos produtos', () => {
  it('devolve o imageUrl gravado no produto', async () => {
    await insertProducts([
      { name: 'Arroz 5kg', priceCents: 2990, stock: 15, imageUrl: '/images/products/arroz.jpg' },
    ]);

    const res = await request(app).get('/products');

    expect(res.body[0].imageUrl).toBe('/images/products/arroz.jpg');
  });

  it('serve o arquivo da foto como imagem', async () => {
    const res = await request(app).get('/images/products/arroz.jpg');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/jpeg');
  });
});

describe('rota inexistente', () => {
  it('responde 404 no formato de erro padrão', async () => {
    const res = await request(app).get('/nao-existe');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
