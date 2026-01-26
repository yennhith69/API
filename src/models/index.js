const { sequelize } = require('../config/db');
const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');

/**
 * Thiết lập mối quan hệ giữa các models
 */

// Category có nhiều Product
Category.hasMany(Product, {
    foreignKey: 'categoryId',
    as: 'products'
});

// Product thuộc về Category
Product.belongsTo(Category, {
    foreignKey: 'categoryId',
    as: 'category'
});

module.exports = {
    sequelize,
    Category,
    Product,
    User
};
