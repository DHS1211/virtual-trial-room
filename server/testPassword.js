const bcrypt = require('bcryptjs');
const User = require('./models/UserMySQL');
const { sequelize } = require('./config/mysql');
require('dotenv').config();

const testPassword = async () => {
  try {
    await sequelize.authenticate();
    const admin = await User.findOne({ where: { email: 'admin@virtualtrialroom.com' } });
    if (admin) {
      console.log('Testing password "password123" for admin...');
      const isMatch = await bcrypt.compare('password123', admin.password);
      console.log('Match result:', isMatch);
    }
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};
testPassword();
