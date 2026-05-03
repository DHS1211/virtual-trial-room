const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/mysql');

const ProductMySQL = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  brand: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  gender: {
    type: DataTypes.ENUM('men', 'women', 'kids', 'unisex'),
    allowNull: false,
  },
  size: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  color: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  material: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  discountPrice: {
    type: DataTypes.DECIMAL(10, 2),
    validate: {
      min: 0,
    },
  },
  productType: {
    type: DataTypes.ENUM('new', 'used'),
    allowNull: false,
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 0,
    },
  },
  tags: {
    type: DataTypes.TEXT, // Store as JSON string or comma-separated
    defaultValue: '[]',
    get() {
      const rawValue = this.getDataValue('tags');
      if (!rawValue) return [];
      try {
        return typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
      } catch (e) {
        console.error('Error parsing tags JSON:', e);
        return [];
      }
    },
    set(value) {
      this.setDataValue('tags', JSON.stringify(value));
    },
  },
  images: {
    type: DataTypes.TEXT, // Store as JSON string
    allowNull: false,
    get() {
      const rawValue = this.getDataValue('images');
      if (!rawValue) return [];
      try {
        return typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;
      } catch (e) {
        console.error('Error parsing images JSON:', e);
        return [];
      }
    },
    set(value) {
      this.setDataValue('images', JSON.stringify(value));
    },
  },
  seller: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  sellerRole: {
    type: DataTypes.ENUM('seller', 'dealer'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'pending', 'rejected'),
    defaultValue: 'active',
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  shippingInfo: {
      type: DataTypes.TEXT,
    },
  }, {
    timestamps: true,
  });

module.exports = ProductMySQL;
