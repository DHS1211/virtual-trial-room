const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const testConnection = async () => {
  const { MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, MYSQL_PORT } = process.env;
  
  console.log('Attempting to connect to MySQL with:');
  console.log(`Host: ${MYSQL_HOST}`);
  console.log(`User: ${MYSQL_USER}`);
  console.log(`Port: ${MYSQL_PORT}`);
  console.log(`Database: ${MYSQL_DATABASE}`);

  try {
    const connection = await mysql.createConnection({
      host: MYSQL_HOST,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      port: MYSQL_PORT
    });
    console.log('✅ Successfully connected to MySQL server.');
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\`;`);
    console.log(`✅ Database \`${MYSQL_DATABASE}\` checked/created.`);
    
    await connection.end();
    console.log('✅ Connection closed.');
  } catch (error) {
    console.error('❌ MySQL Connection Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('Hint: Is your MySQL server running?');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('Hint: Check your MYSQL_USER and MYSQL_PASSWORD in .env');
    }
  }
};

testConnection();
