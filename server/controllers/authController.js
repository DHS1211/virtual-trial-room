const { User } = require('../models');
const generateToken = require('../utils/generateToken');
const { asyncHandler, AppError } = require('../middleware/errorMiddleware');
const fs = require('fs');
const path = require('path');

// @desc    Upload profile image
// @route   POST /api/auth/profile-image
// @access  Private
exports.uploadProfileImage = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a file', 400));
  }

  const user = await User.findByPk(req.user.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  // Delete old image if it exists
  if (user.profileImage && user.profileImage.startsWith('uploads/')) {
    const oldPath = path.join(__dirname, '..', user.profileImage);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  user.profileImage = `uploads/profiles/${req.file.filename}`;
  await user.save();

  res.json({
    id: user.id,
    profileImage: user.profileImage,
  });
});

// @desc    Delete profile image
// @route   DELETE /api/auth/profile-image
// @access  Private
exports.deleteProfileImage = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.user.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (user.profileImage && user.profileImage.startsWith('uploads/')) {
    const oldPath = path.join(__dirname, '..', user.profileImage);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  user.profileImage = '';
  await user.save();

  res.json({
    id: user.id,
    profileImage: '',
  });
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = asyncHandler(async (req, res, next) => {
  console.log('--- Registration Attempt ---');
  console.log('Request Body:', JSON.stringify(req.body, null, 2));
  
  const { name, email, password, phone, role, address, businessName } = req.body;

  if (!name || !email || !password || !phone || !address) {
    console.log('Missing fields:', { name: !!name, email: !!email, password: !!password, phone: !!phone, address: !!address });
    return next(new AppError('Please provide all required fields', 400));
  }

  try {
    console.log('Checking if user exists...');
    const userExists = await User.findOne({ where: { email } });

    if (userExists) {
      console.log('User already exists:', email);
      return next(new AppError('User already exists', 400));
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      address,
      businessName: role === 'dealer' ? businessName : undefined,
    });

    if (user) {
      console.log('User created successfully:', user.id);
      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        profileImage: user.profileImage,
        businessName: user.businessName,
        token: generateToken(user.id),
      });
    } else {
      console.log('User creation failed - no user object returned');
      return next(new AppError('Invalid user data', 400));
    }
  } catch (error) {
    console.error('MySQL Error during registration:', error);
    return next(new AppError(`Database Error: ${error.message}`, 500));
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = asyncHandler(async (req, res, next) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const user = await User.findOne({ where: { email } });

  if (!user || !(await user.matchPassword(password))) {
    return next(new AppError('Invalid email or password', 401));
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    profileImage: user.profileImage,
    businessName: user.businessName,
    token: generateToken(user.id),
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateUserProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.user.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.phone = req.body.phone || user.phone;
  user.address = req.body.address || user.address;
  user.businessName = req.body.businessName || user.businessName;

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.json({
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    phone: updatedUser.phone,
    address: updatedUser.address,
    profileImage: updatedUser.profileImage,
    businessName: updatedUser.businessName,
    token: generateToken(updatedUser.id),
  });
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getUserProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findByPk(req.user.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    profileImage: user.profileImage,
    businessName: user.businessName,
    accountStatus: user.accountStatus,
  });
});
