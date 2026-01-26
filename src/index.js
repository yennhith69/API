const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load biến môi trường từ file .env ở thư mục gốc (API/)
dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('./config/db');
// Import models để thiết lập associations
require('./models');

// Import Routes
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');

// Import Middleware
const errorHandler = require('./middlewares/errorHandler');

// Khởi tạo Express app
const app = express();

// ========== MIDDLEWARE ==========
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== STATIC FILES (Frontend) ==========
app.use(express.static(path.join(__dirname, '../public')));

// ========== KẾT NỐI DATABASE ==========
connectDB();

// ========== API ROUTES ==========
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

// ========== FRONTEND ROUTE ==========
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ========== ERROR HANDLER ==========
app.use(errorHandler);

// ========== START SERVER ==========
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    console.log(`🌐 Frontend: http://localhost:${PORT}`);
    console.log(`📦 API Categories: http://localhost:${PORT}/api/categories`);
    console.log(`📱 API Products: http://localhost:${PORT}/api/products`);
});
