const { Cart, CartItem, Product } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
exports.getCart = asyncHandler(async (req, res, next) => {
  let cart = await Cart.findOne({ 
    where: { userId: req.user.id },
    include: [{
      model: CartItem,
      as: 'items',
      include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price', 'stock', 'seller'] }]
    }]
  });

  if (!cart) {
    cart = await Cart.create({ userId: req.user.id });
    cart.items = [];
  }
  res.json(cart);
});

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
exports.addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity, size } = req.body;

  if (!productId || !quantity) {
    return next(new AppError('Please provide product ID and quantity', 400));
  }
  
  const product = await Product.findByPk(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // If product has sizes but none provided, use first available or default to empty string
  let finalSize = size;
  if (!finalSize) {
    if (product.size) {
      const sizes = Array.isArray(product.size) ? product.size : [product.size];
      finalSize = sizes[0] || '';
    } else {
      finalSize = '';
    }
  }

  if (product.stock < quantity) {
    return next(new AppError('Insufficient stock', 400));
  }

  let cart = await Cart.findOne({ where: { userId: req.user.id } });
  if (!cart) {
    cart = await Cart.create({ userId: req.user.id });
  }

  // Check if item already exists in cart with same size
  let cartItem = await CartItem.findOne({
    where: { cartId: cart.id, productId, size: finalSize }
  });

  if (cartItem) {
    // product exists in the cart with same size, update the quantity
    cartItem.quantity += quantity;
    cartItem.price = product.price;
    await cartItem.save();
  } else {
    // product does not exists in cart with same size, add new item
    await CartItem.create({ 
      cartId: cart.id, 
      productId, 
      quantity, 
      price: product.price, 
      size: finalSize 
    });
  }

  const updatedCart = await Cart.findOne({ 
    where: { userId: req.user.id },
    include: [{
      model: CartItem,
      as: 'items',
      include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price', 'stock', 'seller'] }]
    }]
  });
  res.status(200).json(updatedCart);
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
exports.removeFromCart = asyncHandler(async (req, res, next) => {
  let cart = await Cart.findOne({ where: { userId: req.user.id } });
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  // Find the cart item by its ID or by product ID
  // Based on the frontend usage, it's usually the product ID
  await CartItem.destroy({
    where: { cartId: cart.id, productId: req.params.id }
  });

  const updatedCart = await Cart.findOne({ 
    where: { userId: req.user.id },
    include: [{
      model: CartItem,
      as: 'items',
      include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price', 'stock', 'seller'] }]
    }]
  });
  res.status(200).json(updatedCart);
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
// @access  Private
exports.updateCartItemQuantity = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;

  if (!productId || quantity === undefined) {
    return next(new AppError('Please provide product ID and quantity', 400));
  }

  const cart = await Cart.findOne({ where: { userId: req.user.id } });
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const product = await Product.findByPk(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.stock < quantity) {
    return next(new AppError(`Only ${product.stock} units available in stock`, 400));
  }

  const cartItem = await CartItem.findOne({
    where: { cartId: cart.id, productId }
  });

  if (!cartItem) {
    return next(new AppError('Item not found in cart', 404));
  }

  if (quantity <= 0) {
    await cartItem.destroy();
  } else {
    cartItem.quantity = quantity;
    await cartItem.save();
  }

  const updatedCart = await Cart.findOne({ 
    where: { userId: req.user.id },
    include: [{
      model: CartItem,
      as: 'items',
      include: [{ model: Product, as: 'product', attributes: ['id', 'title', 'images', 'price', 'stock', 'seller'] }]
    }]
  });
  res.status(200).json(updatedCart);
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = asyncHandler(async (req, res, next) => {
  let cart = await Cart.findOne({ where: { userId: req.user.id } });
  if (cart) {
    await CartItem.destroy({ where: { cartId: cart.id } });
  }
  res.json({ message: 'Cart cleared' });
});
