const { Order, OrderItem, Product, Cart, CartItem, User } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');
const { sequelize } = require('../config/mysql');
const { createNotification } = require('./notificationController');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { items, shippingAddress, paymentMethod, totalAmount } = req.body;

  if (!items || items.length === 0) {
    return next(new AppError('No order items', 400));
  }

  // Use a transaction for the order creation
  const t = await sequelize.transaction();

  try {
    // Check stock for all items
    for (const item of items) {
      const product = await Product.findByPk(item.product, { transaction: t });
      if (!product) {
        throw new AppError(`Product ${item.product} not found`, 404);
      }
      if (product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for product ${product.title}`, 400);
      }
    }

    const order = await Order.create({
      buyerId: req.user.id,
      shippingAddress,
      paymentMethod,
      totalAmount,
      orderStatus: 'pending',
      trackingHistory: [{ status: 'pending', comment: 'Order placed' }],
    }, { transaction: t });

    // Create order items and reduce stock
    for (const item of items) {
      const product = await Product.findByPk(item.product, { transaction: t });
      
      await OrderItem.create({
        orderId: order.id,
        productId: item.product,
        quantity: item.quantity,
        price: item.price,
        sellerId: product.seller,
        size: item.size
      }, { transaction: t });

      await product.update({
        stock: product.stock - item.quantity
      }, { transaction: t });

      // Notify Seller
      await createNotification({
        userId: product.seller,
        title: 'New Order Received',
        message: `You have a new order for "${product.title}" (Qty: ${item.quantity}).`,
        type: 'order',
        link: `/seller/earnings`
      });
    }

    // Notify Buyer
    await createNotification({
      userId: req.user.id,
      title: 'Order Placed Successfully',
      message: `Your order #ORD-${order.id.toString().padStart(4, '0')} has been placed.`,
      type: 'order',
      link: `/orders`
    });

    // Clear user cart
    const cart = await Cart.findOne({ where: { userId: req.user.id }, transaction: t });
    if (cart) {
      await CartItem.destroy({ where: { cartId: cart.id }, transaction: t });
    }

    await t.commit();
    res.status(201).json(order);
  } catch (error) {
    await t.rollback();
    next(error);
  }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findByPk(req.params.id, {
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price'] }]
      },
      { model: User, as: 'buyer', attributes: ['id', 'name', 'email', 'phone', 'address'] }
    ]
  });

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  // Check if user is buyer, seller of an item, or admin
  const isBuyer = order.buyerId === req.user.id;
  const isSeller = order.items.some(item => item.sellerId === req.user.id);
  const isAdmin = req.user.role === 'admin';

  if (!isBuyer && !isSeller && !isAdmin) {
    return next(new AppError('Not authorized to view this order', 401));
  }

  res.json(order);
});

// @desc    Get user's orders (Buyer)
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.findAll({
    where: { buyerId: req.user.id },
    include: [{
      model: OrderItem,
      as: 'items',
      include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price'] }]
    }],
    order: [['createdAt', 'DESC']]
  });
  res.json(orders);
});

// @desc    Get seller's orders
// @route   GET /api/orders/sellerorders
// @access  Private
exports.getSellerOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.findAll({
    include: [
      {
        model: OrderItem,
        as: 'items',
        where: { sellerId: req.user.id },
        include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price'] }]
      },
      { model: User, as: 'buyer', attributes: ['id', 'name', 'email', 'phone', 'address'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  
  res.json(orders);
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Seller/Dealer/Admin)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderStatus, comment } = req.body;
  const order = await Order.findByPk(req.params.id, {
    include: [{ model: OrderItem, as: 'items' }]
  });

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  // Check if seller owns any item in the order or is admin
  const isSeller = order.items.some(item => item.sellerId === req.user.id);
  if (!isSeller && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this order', 401));
  }

  // Update tracking history
  const history = order.trackingHistory;
  history.push({ status: orderStatus, comment, timestamp: new Date() });

  // If order is cancelled, restore stock
  if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
    const t = await sequelize.transaction();
    try {
      for (const item of order.items) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        if (product) {
          await product.update({
            stock: product.stock + item.quantity
          }, { transaction: t });
        }
      }
      
      await order.update({
        orderStatus,
        trackingHistory: history
      }, { transaction: t });

      await t.commit();
    } catch (error) {
      await t.rollback();
      return next(error);
    }
  } else {
    await order.update({
      orderStatus,
      trackingHistory: history
    });
  }

  // Notify Buyer
  const displayStatus = orderStatus === 'confirmed' ? 'Confirmed' : orderStatus;
  await createNotification({
    userId: order.buyerId,
    title: `Order ${displayStatus}`,
    message: orderStatus === 'confirmed' 
      ? `Great news! Your order #ORD-${order.id.toString().padStart(4, '0')} has been approved by the seller.`
      : `Your order #ORD-${order.id.toString().padStart(4, '0')} status is now ${orderStatus}. ${comment || ''}`,
    type: 'order',
    link: `/orders`
  });

  res.json(order);
});
