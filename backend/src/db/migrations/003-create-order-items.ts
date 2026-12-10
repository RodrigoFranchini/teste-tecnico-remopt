import { DataTypes, Op } from 'sequelize';
import type { Migration } from '../migrator';

export const up: Migration = async ({ context: queryInterface }) => {
  await queryInterface.createTable('order_items', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'orders', key: 'id' },
      onDelete: 'CASCADE',
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'products', key: 'id' },
      onDelete: 'RESTRICT',
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    // Preço do produto no momento da compra: o histórico não muda se o preço mudar.
    unit_price_cents: { type: DataTypes.INTEGER, allowNull: false },
  });

  await queryInterface.addConstraint('order_items', {
    type: 'check',
    name: 'order_items_quantity_positive',
    fields: ['quantity'],
    where: { quantity: { [Op.gt]: 0 } },
  });
  await queryInterface.addConstraint('order_items', {
    type: 'check',
    name: 'order_items_unit_price_cents_non_negative',
    fields: ['unit_price_cents'],
    where: { unit_price_cents: { [Op.gte]: 0 } },
  });
  await queryInterface.addIndex('order_items', ['order_id']);
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('order_items');
};
