const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

/**
 * Model Product - Sản phẩm công nghệ
 * Liên kết với Category
 */
const Product = sequelize.define('Product', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Tên sản phẩm là bắt buộc' },
            len: { args: [1, 200], msg: 'Tên sản phẩm không quá 200 ký tự' }
        }
    },
    slug: {
        type: DataTypes.STRING(250),
        unique: true
    },
    description: {
        type: DataTypes.TEXT
    },
    price: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        validate: {
            min: { args: [0], msg: 'Giá không được âm' }
        }
    },
    salePrice: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'sale_price',
        validate: {
            min: { args: [0], msg: 'Giá khuyến mãi không được âm' }
        }
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'category_id',
        references: {
            model: 'categories',
            key: 'id'
        }
    },
    brand: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Thương hiệu là bắt buộc' }
        }
    },
    images: {
        type: DataTypes.JSON, // Mảng URL hình ảnh
        defaultValue: []
    },
    specifications: {
        type: DataTypes.JSON, // Thông số kỹ thuật
        defaultValue: {}
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: { args: [0], msg: 'Số lượng không được âm' }
        }
    },
    sold: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    ratingAverage: {
        type: DataTypes.DECIMAL(2, 1),
        defaultValue: 0,
        field: 'rating_average',
        validate: {
            min: 0,
            max: 5
        }
    },
    ratingCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'rating_count'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    },
    isFeatured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_featured'
    }
}, {
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            unique: true,
            fields: ['name', 'brand', 'category_id'],
            name: 'unique_product'
        }
    ],
    hooks: {
        beforeSave: (product) => {
            if (product.changed('name') || !product.slug) {
                product.slug = product.name
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/đ/g, 'd')
                    .replace(/Đ/g, 'D')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '')
                    + '-' + Date.now();
            }
        }
    }
});

module.exports = Product;
