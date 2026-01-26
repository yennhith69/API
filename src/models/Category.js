const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

/**
 * Model Category - Danh mục sản phẩm công nghệ
 * Ví dụ: Điện thoại, Máy tính, Tablet, Phụ kiện...
 */
const Category = sequelize.define('Category', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: { msg: 'Tên danh mục là bắt buộc' },
            len: { args: [1, 100], msg: 'Tên danh mục không quá 100 ký tự' }
        }
    },
    slug: {
        type: DataTypes.STRING(150),
        unique: true
    },
    description: {
        type: DataTypes.STRING(500),
        validate: {
            len: { args: [0, 500], msg: 'Mô tả không quá 500 ký tự' }
        }
    },
    image: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'categories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
        beforeSave: (category) => {
            if (category.changed('name') || !category.slug) {
                category.slug = category.name
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/đ/g, 'd')
                    .replace(/Đ/g, 'D')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
            }
        }
    }
});

module.exports = Category;
