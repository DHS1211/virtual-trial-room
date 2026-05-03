const User = require('./UserMySQL');
const Product = require('./ProductMySQL');
const Cart = require('./CartMySQL');
const CartItem = require('./CartItemMySQL');
const Order = require('./OrderMySQL');
const OrderItem = require('./OrderItemMySQL');
const Wishlist = require('./WishlistMySQL');
const Notification = require('./NotificationMySQL');

// User - Product (Seller)
User.hasMany(Product, { foreignKey: 'seller', as: 'products' });
Product.belongsTo(User, { foreignKey: 'seller', as: 'sellerDetails' });

// User - Cart
User.hasOne(Cart, { foreignKey: 'userId', as: 'cart' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// Cart - CartItem
Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId' });

// CartItem - Product
CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(CartItem, { foreignKey: 'productId' });

// User - Order (Buyer)
User.hasMany(Order, { foreignKey: 'buyerId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'buyerId', as: 'buyer' });

// Order - OrderItem
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// OrderItem - Product
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(OrderItem, { foreignKey: 'productId' });

// OrderItem - User (Seller)
OrderItem.belongsTo(User, { foreignKey: 'sellerId', as: 'seller' });
User.hasMany(OrderItem, { foreignKey: 'sellerId' });

// Wishlist Associations
User.hasMany(Wishlist, { foreignKey: 'userId', as: 'wishlist' });
Wishlist.belongsTo(User, { foreignKey: 'userId' });
Product.hasMany(Wishlist, { foreignKey: 'productId', as: 'wishlistedBy' });
Wishlist.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// User - Notification
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId' });

const { sequelize } = require('../config/mysql');

module.exports = {
  sequelize,
  User,
  Product,
  Cart,
  CartItem,
  Order,
  OrderItem,
  Wishlist,
  Notification
};
