const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const CartMySQL = sequelize.define('Cart', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true, // One cart per user
  },
}, {
  timestamps: true,
});

module.exports = CartMySQL;
