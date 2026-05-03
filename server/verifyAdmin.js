const { User } = require('./models');
const { sequelize } = require('./config/mysql');
require('dotenv').config();

const verifyAdmin = async () => {
  try {
    await sequelize.authenticate();
    const admin = await User.findOne({ where: { email: 'admin@virtualtrialroom.com' } });
    if (admin) {
      console.log('Admin user found:');
      console.log({
        id: admin.id,
        email: admin.email,
        role: admin.role,
        isVerified: admin.isVerified,
        accountStatus: admin.accountStatus,
        passwordHash: admin.password.substring(0, 10) + '...'
      });
    } else {
      console.log('Admin user NOT found!');
    }
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};
verifyAdmin();
