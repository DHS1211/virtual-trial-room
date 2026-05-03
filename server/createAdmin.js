const { User } = require('./models');
const { sequelize } = require('./config/mysql');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL...');

    const email = 'admin@virtualtrialroom.com';
    const password = 'password123';

    // Check if admin already exists
    const adminExists = await User.findOne({ where: { email } });

    if (adminExists) {
      console.log('Admin user already exists. Updating password...');
      adminExists.password = password;
      adminExists.role = 'admin';
      adminExists.isVerified = true;
      adminExists.accountStatus = 'verified';
      await adminExists.save();
      console.log('Admin user updated successfully!');
    } else {
      console.log('Creating new admin user...');
      await User.create({
        name: 'Admin User',
        email,
        password,
        role: 'admin',
        phone: '1234567890',
        address: 'Admin Headquarters',
        isVerified: true,
        accountStatus: 'verified'
      });
      console.log('Admin user created successfully!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
