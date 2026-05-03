const { Wishlist, Product } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
exports.getWishlist = asyncHandler(async (req, res, next) => {
  const wishlist = await Wishlist.findAll({
    where: { userId: req.user.id },
    include: [{ model: Product, as: 'product' }],
    order: [['createdAt', 'DESC']]
  });
  res.json(wishlist);
});

// @desc    Add product to wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
exports.addToWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  
  const product = await Product.findByPk(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  const existing = await Wishlist.findOne({
    where: { userId: req.user.id, productId }
  });

  if (existing) {
    return next(new AppError('Product already in wishlist', 400));
  }

  const wishlistItem = await Wishlist.create({
    userId: req.user.id,
    productId
  });

  res.status(201).json(wishlistItem);
});

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
exports.removeFromWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  
  const result = await Wishlist.destroy({
    where: { userId: req.user.id, productId }
  });

  if (!result) {
    return next(new AppError('Item not found in wishlist', 404));
  }

  res.json({ message: 'Item removed from wishlist' });
});

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
// @access  Private
exports.checkWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const wishlistItem = await Wishlist.findOne({
    where: { userId: req.user.id, productId }
  });
  res.json({ isInWishlist: !!wishlistItem });
});
