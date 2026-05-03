const { User, Order, Product, OrderItem } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');
const { sequelize } = require('../config/mysql');
const { Op } = require('sequelize');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = asyncHandler(async (req, res, next) => {
  // 1. User Stats
  const totalUsers = await User.count();
  const usersByRole = await User.findAll({
    attributes: ['role', [sequelize.fn('COUNT', sequelize.col('role')), 'count']],
    group: ['role']
  });

  // 2. Order Stats
  const totalOrders = await Order.count();
  const ordersByStatus = await Order.findAll({
    attributes: ['orderStatus', [sequelize.fn('COUNT', sequelize.col('orderStatus')), 'count']],
    group: ['orderStatus']
  });

  // 3. Revenue Stats
  const totalRevenue = await Order.sum('totalAmount') || 0;

  // 4. Product Stats
  const totalProducts = await Product.count();
  const productsByCategory = await Product.findAll({
    attributes: ['category', [sequelize.fn('COUNT', sequelize.col('category')), 'count']],
    group: ['category']
  });

  // 5. Recent Activity (Recent Users & Recent Orders)
  const recentUsers = await User.findAll({
    limit: 5,
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'name', 'email', 'role', 'createdAt']
  });

  const recentOrders = await Order.findAll({
    limit: 5,
    order: [['createdAt', 'DESC']],
    include: [{ model: User, as: 'buyer', attributes: ['name', 'email'] }]
  });

  res.json({
    users: {
      total: totalUsers,
      byRole: usersByRole,
      recent: recentUsers
    },
    orders: {
      total: totalOrders,
      byStatus: ordersByStatus,
      recent: recentOrders
    },
    revenue: {
      total: totalRevenue
    },
    products: {
      total: totalProducts,
      byCategory: productsByCategory
    }
  });
});

// @desc    Get all users (for admin management)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.findAll({
    order: [['createdAt', 'DESC']]
  });
  res.json(users);
});

// @desc    Get all orders (for admin management)
// @route   GET /api/admin/orders
// @access  Private (Admin)
exports.getAllOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.findAll({
    include: [
      { model: User, as: 'buyer', attributes: ['id', 'name', 'email'] },
      { 
        model: OrderItem, 
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['title', 'price'] }]
      }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(orders);
});
