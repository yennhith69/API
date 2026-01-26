const { Sequelize } = require('sequelize');

/**
 * Cấu hình kết nối PostgreSQL với Sequelize
 */
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false, // Tắt log SQL queries (bật = console.log)
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

/**
 * Kiểm tra kết nối database
 */
const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Đã kết nối PostgreSQL thành công!');
        
        // Sync tất cả models (tạo bảng nếu chưa có)
        await sequelize.sync({ alter: true });
        console.log('✅ Đã đồng bộ tất cả models');
    } catch (error) {
        console.error('❌ Không thể kết nối PostgreSQL:', error.message);
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };
