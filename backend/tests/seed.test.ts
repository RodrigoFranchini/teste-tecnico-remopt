import { existsSync } from 'node:fs';
import path from 'node:path';
import { seedIfEmpty, seedProducts } from '../src/db/seed';
import { Product } from '../src/models';
import { insertProducts, resetDatabase } from './helpers/db';

beforeEach(async () => {
  await resetDatabase();
});

describe('seed', () => {
  it('insere os produtos de exemplo, com ao menos dois esgotados', async () => {
    await seedIfEmpty();

    expect(await Product.count()).toBe(seedProducts.length);
    expect(await Product.count({ where: { stock: 0 } })).toBeGreaterThanOrEqual(2);
  });

  it('todo produto de exemplo tem uma foto que existe em public/', () => {
    for (const product of seedProducts) {
      expect(product.imageUrl).toMatch(/^\/images\/products\/.+\.jpg$/);
      expect(existsSync(path.join(__dirname, '..', 'public', product.imageUrl))).toBe(true);
    }
  });

  it('não duplica produtos quando roda de novo', async () => {
    await seedIfEmpty();
    await seedIfEmpty();

    expect(await Product.count()).toBe(seedProducts.length);
  });

  it('não insere nada se já houver produtos', async () => {
    await insertProducts([{ name: 'Arroz 5kg', priceCents: 2990, stock: 1 }]);

    await seedIfEmpty();

    expect(await Product.count()).toBe(1);
  });
});
