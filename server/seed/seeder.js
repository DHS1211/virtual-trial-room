const { User, Product, sequelize } = require('../models');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const users = [
  {
    name: 'John Seller',
    email: 'seller@virtualtrialroom.com',
    password: 'password123',
    role: 'seller',
    phone: '0987654321',
    address: '456 Seller Ave, City, Country',
    isVerified: true,
    accountStatus: 'verified'
  },
  {
    name: 'Fashion Dealer',
    email: 'dealer@virtualtrialroom.com',
    password: 'password123',
    role: 'dealer',
    phone: '1122334455',
    address: '789 Dealer Blvd, City, Country',
    businessName: 'Trendy Fashion Ltd',
    isVerified: true,
    accountStatus: 'verified'
  },
  {
    name: 'Jane Buyer',
    email: 'buyer@virtualtrialroom.com',
    password: 'password123',
    role: 'buyer',
    phone: '5544332211',
    address: '321 Buyer Ln, City, Country',
    isVerified: true,
    accountStatus: 'verified'
  }
];

const productsData = [
  {
    title: 'Vintage Denim Jacket',
    brand: 'Levi\'s',
    price: 499,
    images: [
      'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1550611029-db358bd69311?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Clothing',
    productType: 'used',
    size: 'L',
    gender: 'unisex',
    color: 'Blue / Black',
    material: 'Denim',
    stock: 5,
    location: 'India',
    description: 'Classic vintage denim jacket. Available in Blue and Black washes.',
    status: 'active'
  },
  {
    title: 'Premium Sports Sneakers',
    brand: 'Nike',
    price: 899,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Shoes',
    productType: 'new',
    size: 'UK 9',
    gender: 'unisex',
    color: 'Red / White / Tan',
    material: 'Leather/Mesh',
    stock: 10,
    location: 'India',
    description: 'High-performance sneakers in three distinct colorways. Image 1: Red Edition, Image 2: White Edition, Image 3: Tan/Brown Edition.',
    status: 'active'
  },
  {
    title: 'Sustainable Cotton Tote',
    brand: 'EcoWear',
    price: 149,
    images: [
      'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Accessories',
    productType: 'new',
    size: 'OS',
    gender: 'unisex',
    color: 'Beige',
    material: 'Organic Cotton',
    condition: 'New',
    stock: 50,
    location: 'India',
    description: '100% organic cotton tote bag. Durable and eco-friendly.',
    status: 'active'
  }
];

const seedDB = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced (force: true)');

    const createdUsers = await User.bulkCreate(users, { individualHooks: true });
    console.log('Users seeded');

    const seller = createdUsers.find(u => u.role === 'seller');
    const dealer = createdUsers.find(u => u.role === 'dealer');

    const productsWithSellers = productsData.map(product => ({
      ...product,
      seller: product.productType === 'new' ? dealer.id : seller.id,
      sellerRole: product.productType === 'new' ? 'dealer' : 'seller'
    }));

    await Product.bulkCreate(productsWithSellers);
    console.log('Products seeded');

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
