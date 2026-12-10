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

describe('GET /products?search=', () => {
  beforeEach(async () => {
    await insertProducts([
      { name: 'Arroz 5kg', priceCents: 2990, stock: 15 },
      { name: 'Feijão carioca 1kg', priceCents: 849, stock: 20 },
      { name: 'Pão de forma', priceCents: 799, stock: 10 },
      { name: 'Detergente 100% neutro', priceCents: 279, stock: 50 },
    ]);
  });

  const names = (body: { name: string }[]) => body.map((product) => product.name);

  it('encontra pelo trecho do nome, sem diferenciar maiúsculas', async () => {
    const res = await request(app).get('/products').query({ search: 'ARROZ' });

    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(['Arroz 5kg']);
  });

  it('ignora acentos na busca e no nome', async () => {
    const semAcento = await request(app).get('/products').query({ search: 'feijao' });
    const comAcento = await request(app).get('/products').query({ search: 'pÃO' });

    expect(names(semAcento.body)).toEqual(['Feijão carioca 1kg']);
    expect(names(comAcento.body)).toEqual(['Pão de forma']);
  });

  it('devolve lista vazia quando nada combina', async () => {
    const res = await request(app).get('/products').query({ search: 'chocolate' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('trata % e _ como texto comum, não como curinga', async () => {
    const percent = await request(app).get('/products').query({ search: '%' });
    const underscore = await request(app).get('/products').query({ search: '_' });

    expect(names(percent.body)).toEqual(['Detergente 100% neutro']);
    expect(underscore.body).toEqual([]);
  });

  it('busca em branco lista todos os produtos', async () => {
    const res = await request(app).get('/products').query({ search: '   ' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  it('recusa busca com mais de 100 caracteres', async () => {
    const res = await request(app).get('/products').query({ search: 'a'.repeat(101) });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('recusa o parâmetro repetido', async () => {
    const res = await request(app).get('/products?search=arroz&search=pao');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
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
