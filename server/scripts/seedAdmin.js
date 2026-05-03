const { User } = require('../models');
require('dotenv').config();
const { connectMySQL } = require('../config/mysql');

const seedAdmin = async () => {
  try {
    console.log('🔄 Connecting to database...');
    await connectMySQL();

    const adminEmail = 'admin12@gmail.com';
    const adminPassword = '121';

    console.log(`🔍 Checking if admin exists: ${adminEmail}`);
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (existingAdmin) {
      console.log('⚠️ Admin user already exists. Updating role to admin...');
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('✅ Admin user role updated.');
    } else {
      console.log('➕ Creating new admin user...');
      await User.create({
        name: 'System Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        phone: '0000000000',
        address: 'System HQ'
      });
      console.log('✅ Admin user created successfully.');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    process.exit(1);
  }
};

seedAdmin();
