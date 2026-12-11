import type { QueryInterface } from 'sequelize';
import { SequelizeStorage, Umzug, type MigrationFn } from 'umzug';
import { sequelize } from './sequelize';
import * as createProducts from './migrations/001-create-products';
import * as createOrders from './migrations/002-create-orders';
import * as createOrderItems from './migrations/003-create-order-items';
import * as addProductImageUrl from './migrations/004-add-product-image-url';
import * as enableUnaccent from './migrations/005-enable-unaccent';
import * as uniqueProductName from './migrations/006-unique-product-name';

export type Migration = MigrationFn<QueryInterface>;

// Lista explícita (em vez de glob) para funcionar igual com ts-jest e com o build em dist/.
const migrations = [
  { name: '001-create-products', ...createProducts },
  { name: '002-create-orders', ...createOrders },
  { name: '003-create-order-items', ...createOrderItems },
  { name: '004-add-product-image-url', ...addProductImageUrl },
  { name: '005-enable-unaccent', ...enableUnaccent },
  { name: '006-unique-product-name', ...uniqueProductName },
];

export const migrator = new Umzug({
  migrations,
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'sequelize_meta' }),
  logger: undefined,
});

export async function runMigrations(): Promise<void> {
  await migrator.up();
}
