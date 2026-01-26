const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

/**
 * Model User trong PostgreSQL với Sequelize
 * Tương đương với bảng "users"
 */
const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Tên là bắt buộc' },
            len: { args: [1, 100], msg: 'Tên không được quá 100 ký tự' }
        }
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: { msg: 'Email là bắt buộc' },
            isEmail: { msg: 'Email không hợp lệ' }
        }
    },
    age: {
        type: DataTypes.INTEGER,
        validate: {
            min: { args: [0], msg: 'Tuổi phải lớn hơn 0' },
            max: { args: [150], msg: 'Tuổi không hợp lệ' }
        }
    },
    phone: {
        type: DataTypes.STRING(20)
    },
    address: {
        type: DataTypes.STRING(500)
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = User;
