import { DataTypes, Op } from 'sequelize';
import type { Migration } from '../migrator';

export const up: Migration = async ({ context: queryInterface }) => {
  await queryInterface.createTable('orders', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    total_cents: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addConstraint('orders', {
    type: 'check',
    name: 'orders_total_cents_non_negative',
    fields: ['total_cents'],
    where: { total_cents: { [Op.gte]: 0 } },
  });
};

export const down: Migration = async ({ context: queryInterface }) => {
  await queryInterface.dropTable('orders');
};
