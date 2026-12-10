import { DataTypes, Op } from 'sequelize';
import type { Migration } from '../migrator';

export const up: Migration = async ({ context: queryInterface }) => {
  await queryInterface.createTable('products', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    price_cents: { type: DataTypes.INTEGER, allowNull: false },
    stock: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  // Última barreira contra estoque negativo ou preço inválido, mesmo que o código falhe.
  await queryInterface.addConstraint('products', {
    type: 'check',
    name: 'products_price_cents_non_negative',
    fields: ['price_cents'],
    where: { price_cents: { [Op.gte]: 0 } },
  });
  await queryInterface.addConstraint('products', {
    type: 'check',
    name: 'products_stock_non_negative',
    fields: ['stock'],
    where: { stock: { [Op.gte]: 0 } },
  });
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('products');
};
