import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from 'sequelize';
import { sequelize } from '../db/sequelize';
import type { OrderItem } from './OrderItem';

export class Order extends Model<InferAttributes<Order>, InferCreationAttributes<Order>> {
  declare id: CreationOptional<number>;
  declare totalCents: number;
  declare createdAt: CreationOptional<Date>;

  declare items?: NonAttribute<OrderItem[]>;
}

Order.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    totalCents: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    createdAt: DataTypes.DATE,
  },
  { sequelize, tableName: 'orders', underscored: true, updatedAt: false },
);
