const { Product, User } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');
const { Op } = require('sequelize');

// @desc    Upload product images
// @route   POST /api/products/upload-images
// @access  Private (Seller/Dealer)
exports.uploadProductImages = asyncHandler(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('Please upload at least one image', 400));
  }

  const imageUrls = req.files.map(file => `uploads/products/${file.filename}`);

  res.json({
    images: imageUrls
  });
});

// @desc    Get all products (with filters and pagination)
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  const { 
    search, 
    category, 
    brand, 
    minPrice, 
    maxPrice, 
    size, 
    productType, 
    sellerType, 
    gender, 
    sort,
    page = 1,
    limit = 12
  } = req.query;

  const offset = (page - 1) * limit;
  let where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { brand: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } }
    ];
  }

  if (category && category !== 'All') where.category = category;
  if (brand) where.brand = brand;
  if (gender) where.gender = gender;
  if (size) where.size = size;
  if (productType) where.productType = productType;
  if (sellerType) where.sellerRole = sellerType;

  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = Number(minPrice);
    if (maxPrice) where.price[Op.lte] = Number(maxPrice);
  }

  let order = [['createdAt', 'DESC']];

  if (sort) {
    if (sort === 'priceLowHigh') order = [['price', 'ASC']];
    else if (sort === 'priceHighLow') order = [['price', 'DESC']];
    else if (sort === 'oldest') order = [['createdAt', 'ASC']];
  }

  const { count, rows: products } = await Product.findAndCountAll({
    where,
    order,
    limit: Number(limit),
    offset: Number(offset),
    include: [{ model: User, as: 'sellerDetails', attributes: ['id', 'name', 'profileImage'] }]
  });

  res.json({
    products,
    totalProducts: count,
    totalPages: Math.ceil(count / limit),
    currentPage: Number(page)
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = asyncHandler(async (req, res, next) => {
  const product = await Product.findByPk(req.params.id, {
    include: [{ model: User, as: 'sellerDetails', attributes: ['id', 'name', 'profileImage'] }]
  });
  if (!product) {
    return next(new AppError('Product not found', 404));
  }
  
  res.json(product);
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private (Seller/Dealer)
exports.createProduct = asyncHandler(async (req, res, next) => {
  const { 
    title, description, category, brand, gender, size, color, material, 
    price, discountPrice, productType, stock, tags, images, location, shippingInfo 
  } = req.body;

  // Basic validation
  if (!title || !description || !category || !brand || !price || !stock || !images || images.length === 0) {
    return next(new AppError('Please provide all required product details', 400));
  }

  // Business rules validation
  if (req.user.role === 'seller' && productType !== 'used') {
    return next(new AppError('Individual sellers can only list used products', 400));
  }
  if (req.user.role === 'dealer' && productType !== 'new') {
    return next(new AppError('Dealers can only list new products', 400));
  }

  const product = await Product.create({
    title,
    description,
    category,
    brand,
    gender,
    size,
    color,
    material,
    price,
    discountPrice,
    productType,
    stock,
    tags,
    images,
    location,
    shippingInfo,
    seller: req.user.id,
    sellerRole: req.user.role,
  });

  res.status(201).json(product);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (Seller/Dealer/Admin)
exports.updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // Check ownership
  if (product.seller !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this product', 401));
  }

  const updatedProduct = await product.update(req.body);
  
  res.json(updatedProduct);
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Seller/Dealer/Admin)
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByPk(req.params.id);

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // Check ownership
  if (product.seller !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to delete this product', 401));
  }

  await product.destroy();
  res.json({ message: 'Product removed' });
});

// @desc    Get all products for admin
// @route   GET /api/products/all-admin
// @access  Private (Admin)
exports.getAllProductsAdmin = asyncHandler(async (req, res, next) => {
  const products = await Product.findAll({
    include: [{ model: User, as: 'sellerDetails', attributes: ['id', 'name', 'role'] }]
  });
  res.json(products);
});

// @desc    Get products by seller
// @route   GET /api/products/myproducts
// @access  Private (Seller/Dealer)
exports.getMyProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.findAll({ 
    where: { seller: req.user.id },
    order: [['createdAt', 'DESC']]
  });
  console.log(`--- DEBUG: GET MY PRODUCTS (Seller ID: ${req.user.id}) ---`);
  console.log('Products Found:', products.length);
  if (products.length > 0) {
    console.log('First Product Status:', products[0].status);
  }
  console.log('---------------------------');
  res.json(products);
});
