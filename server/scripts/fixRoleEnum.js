const { sequelize } = require('../config/mysql');
require('dotenv').config();

const updateRoleEnum = async () => {
  try {
    console.log('🔄 Connecting to database to alter table...');
    await sequelize.authenticate();
    
    // Manually alter the Users table to update the ENUM column for role
    console.log('🛠️ Altering Users table role column...');
    await sequelize.query("ALTER TABLE Users MODIFY COLUMN role ENUM('buyer', 'seller', 'dealer', 'admin') DEFAULT 'buyer';");
    
    console.log('✅ Users table role column updated successfully.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error altering table:', error);
    process.exit(1);
  }
};

updateRoleEnum();
