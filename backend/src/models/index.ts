import { Order } from './Order';
import { OrderItem } from './OrderItem';
import { Product } from './Product';

Order.hasMany(OrderItem, { as: 'items', foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });

OrderItem.belongsTo(Product, { as: 'product', foreignKey: 'productId' });
Product.hasMany(OrderItem, { as: 'orderItems', foreignKey: 'productId' });

export { Order, OrderItem, Product };
