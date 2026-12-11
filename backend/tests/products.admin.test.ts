import { existsSync, readdirSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app';
import { config } from '../src/config/env';
import { Product } from '../src/models';
import { insertProducts, resetDatabase } from './helpers/db';

const app = createApp();
const uploadsDir = path.join(config.uploadDir, 'products');

// PNG de 1x1 pixel.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);

const uploadedFiles = () => (existsSync(uploadsDir) ? readdirSync(uploadsDir) : []);

beforeEach(async () => {
  await resetDatabase();
  await rm(config.uploadDir, { recursive: true, force: true });
});

afterAll(async () => {
  await rm(config.uploadDir, { recursive: true, force: true });
});

const validProduct = { name: 'Arroz 5kg', priceCents: 2990, stock: 15 };

describe('POST /products', () => {
  it('cadastra o produto e responde 201 com ele', async () => {
    const res = await request(app).post('/products').send(validProduct);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 1, ...validProduct, imageUrl: null });

    const list = await request(app).get('/products');
    expect(list.body).toEqual([res.body]);
  });

  it('tira espaços sobrando do nome e ignora campos que não são do cadastro', async () => {
    const res = await request(app)
      .post('/products')
      .send({ ...validProduct, name: '  Arroz   5kg ', id: 99, imageUrl: '/etc/passwd' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, name: 'Arroz 5kg', imageUrl: null });
  });

  it('aceita estoque zero', async () => {
    const res = await request(app).post('/products').send({ ...validProduct, stock: 0 });

    expect(res.status).toBe(201);
    expect(res.body.stock).toBe(0);
  });

  it.each([
    ['sem nome', { priceCents: 100, stock: 1 }, 'name'],
    ['nome em branco', { ...validProduct, name: '   ' }, 'name'],
    ['nome com mais de 120 caracteres', { ...validProduct, name: 'a'.repeat(121) }, 'name'],
    ['preço zero', { ...validProduct, priceCents: 0 }, 'priceCents'],
    ['preço negativo', { ...validProduct, priceCents: -100 }, 'priceCents'],
    ['preço com casas decimais', { ...validProduct, priceCents: 29.9 }, 'priceCents'],
    ['preço como texto', { ...validProduct, priceCents: '2990' }, 'priceCents'],
    ['preço acima do limite', { ...validProduct, priceCents: 100_000_000 }, 'priceCents'],
    ['estoque negativo', { ...validProduct, stock: -1 }, 'stock'],
    ['estoque fracionado', { ...validProduct, stock: 1.5 }, 'stock'],
    ['estoque acima do limite', { ...validProduct, stock: 1_000_001 }, 'stock'],
  ])('recusa %s com 400 e não grava nada', async (_case, body, field) => {
    const res = await request(app).post('/products').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: 'VALIDATION_ERROR', details: { field } });
    expect(await Product.count()).toBe(0);
  });

  it('recusa corpo que não é objeto', async () => {
    const res = await request(app).post('/products').send([validProduct]);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('recusa nome repetido, sem diferenciar maiúsculas, com 409', async () => {
    await insertProducts([validProduct]);

    const res = await request(app).post('/products').send({ ...validProduct, name: 'ARROZ 5KG' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PRODUCT_NAME_TAKEN');
    expect(res.body.error.message).toBe('Já existe um produto chamado "Arroz 5kg"');
    expect(await Product.count()).toBe(1);
  });
});

describe('PUT /products/:id', () => {
  beforeEach(async () => {
    await insertProducts([
      { ...validProduct, imageUrl: '/images/products/arroz.jpg' },
      { name: 'Café 500g', priceCents: 1890, stock: 3 },
    ]);
  });

  it('substitui nome, preço e estoque e mantém a foto', async () => {
    const changes = { name: 'Arroz integral 5kg', priceCents: 3290, stock: 40 };

    const res = await request(app).put('/products/1').send(changes);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, ...changes, imageUrl: '/images/products/arroz.jpg' });
    const saved = await Product.findByPk(1);
    expect(saved).toMatchObject(changes);
  });

  it('deixa trocar só maiúsculas do próprio nome', async () => {
    const res = await request(app).put('/products/1').send({ ...validProduct, name: 'ARROZ 5KG' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('ARROZ 5KG');
  });

  it('recusa usar o nome de outro produto com 409, sem alterar nada', async () => {
    const res = await request(app).put('/products/1').send({ ...validProduct, name: 'café 500G' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PRODUCT_NAME_TAKEN');
    expect(res.body.error.message).toBe('Já existe um produto chamado "Café 500g"');
    expect((await Product.findByPk(1))?.name).toBe('Arroz 5kg');
  });

  it('responde 404 para produto inexistente', async () => {
    const res = await request(app).put('/products/999').send(validProduct);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it.each(['abc', '0', '-1', '1.5', '99999999999'])('recusa o id "%s" com 400', async (id) => {
    const res = await request(app).put(`/products/${id}`).send(validProduct);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: 'VALIDATION_ERROR', details: { field: 'id' } });
  });

  it('recusa dados inválidos com 400, sem alterar nada', async () => {
    const res = await request(app).put('/products/1').send({ ...validProduct, stock: -5 });

    expect(res.status).toBe(400);
    expect((await Product.findByPk(1))?.stock).toBe(15);
  });
});

describe('PUT /products/:id/image', () => {
  beforeEach(async () => {
    await insertProducts([{ ...validProduct, imageUrl: '/images/products/arroz.jpg' }]);
  });

  const upload = (id: number | string, data: Buffer, filename: string, field = 'image') =>
    request(app).put(`/products/${id}/image`).attach(field, data, filename);

  it('grava a foto, aponta o produto para ela e a serve em /uploads', async () => {
    const res = await upload(1, PNG, 'arroz.png');

    expect(res.status).toBe(200);
    expect(res.body.imageUrl).toMatch(/^\/uploads\/products\/[0-9a-f-]{36}\.png$/);
    expect((await Product.findByPk(1))?.imageUrl).toBe(res.body.imageUrl);

    const served = await request(app).get(res.body.imageUrl);
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/png');
    expect(Buffer.from(served.body)).toEqual(PNG);
  });

  it('usa a extensão do conteúdo real, não a do nome do arquivo', async () => {
    const res = await upload(1, JPG, 'foto.png');

    expect(res.status).toBe(200);
    expect(res.body.imageUrl).toMatch(/\.jpg$/);
  });

  it('apaga a foto enviada antes ao trocar por outra', async () => {
    const first = await upload(1, PNG, 'a.png');
    const second = await upload(1, JPG, 'b.jpg');

    expect(second.status).toBe(200);
    expect(uploadedFiles()).toEqual([path.basename(second.body.imageUrl)]);
    expect((await request(app).get(first.body.imageUrl)).status).toBe(404);
  });

  it('recusa arquivo que não é JPG, PNG nem WebP, mesmo com nome .png', async () => {
    const res = await upload(1, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'x.png');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: 'VALIDATION_ERROR', details: { field: 'image' } });
    expect((await Product.findByPk(1))?.imageUrl).toBe('/images/products/arroz.jpg');
    expect(uploadedFiles()).toEqual([]);
  });

  it('recusa foto com mais de 2 MB', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]);

    const res = await upload(1, big, 'grande.png');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/2 MB/);
    expect(uploadedFiles()).toEqual([]);
  });

  it('recusa requisição sem arquivo', async () => {
    const res = await request(app).put('/products/1/image').send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('recusa arquivo em outro campo que não "image"', async () => {
    const res = await upload(1, PNG, 'a.png', 'photo');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('responde 404 para produto inexistente sem deixar arquivo gravado', async () => {
    const res = await upload(999, PNG, 'a.png');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PRODUCT_NOT_FOUND');
    expect(uploadedFiles()).toEqual([]);
  });
});
