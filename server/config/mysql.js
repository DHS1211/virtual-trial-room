const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, MYSQL_PORT } = process.env;

const sequelize = new Sequelize(
  MYSQL_DATABASE,
  MYSQL_USER,
  MYSQL_PASSWORD,
  {
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    dialect: 'mysql',
    logging: false,
  }
);

const connectMySQL = async () => {
  try {
    // Check if database exists, if not create it
    const connection = await mysql.createConnection({
      host: MYSQL_HOST,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      port: MYSQL_PORT
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\`;`);
    await connection.end();

    await sequelize.authenticate();
    console.log('✅ Connected to MySQL successfully.');
    // Sync models
    console.log('🔄 Synchronizing models...');
    await sequelize.sync({ alter: true });
    console.log('✅ MySQL models synchronized.');
  } catch (error) {
    console.error('Unable to connect to MySQL:', error);
    throw error; // Rethrow to let the main app handle it
  }
};

module.exports = { sequelize, connectMySQL };
