# 📚 Hướng Dẫn Chi Tiết Cấu Trúc API - Tech Shop

## � MỤC LỤC

1. [Tổng Quan Cấu Trúc Thư Mục](#-tổng-quan-cấu-trúc-thư-mục)
2. [Luồng Hoạt Động](#-luồng-hoạt-động-request-flow)
3. [Entry Point - index.js](#-1-indexjs---entry-point)
4. [Config - Cấu Hình Database](#️-2-config---cấu-hình-database)
5. [Models - Định Nghĩa Dữ Liệu](#-3-models---định-nghĩa-cấu-trúc-dữ-liệu)
6. [Routes - Định Tuyến URL](#️-4-routes---định-tuyến-url)
7. [Middlewares - Xử Lý Trung Gian](#-5-middlewares---xử-lý-trung-gian)
8. [Controllers - Xử Lý Request/Response](#-6-controllers---xử-lý-requestresponse)
9. [Services - Logic Nghiệp Vụ](#-7-services---logic-nghiệp-vụ)
10. [🆕 Chống Trùng Lặp Sản Phẩm](#-8-chống-trùng-lặp-sản-phẩm---tính-năng-mới)
11. [Bảng Tổng Hợp CRUD](#-bảng-tổng-hợp-crud)
12. [Test API với Postman](#-test-api-với-postman)
13. [Cách Chạy Project](#-cách-chạy-project)
14. [Câu Hỏi Thường Gặp](#-câu-hỏi-thường-gặp)
15. [🐘 Chuyển Đổi Sang PostgreSQL](#-chuyển-đổi-sang-postgresql)

---

## 📁 Tổng Quan Cấu Trúc Thư Mục

```
src/
├── index.js                 → 🚀 Entry Point - Khởi động server
├── seed.js                  → 🌱 Dữ liệu mẫu
├── config/
│   └── db.js                → ⚙️ Cấu hình kết nối MongoDB
├── models/
│   ├── Category.js          → 📋 Schema danh mục
│   ├── Product.js           → 📦 Schema sản phẩm (có chống trùng lặp)
│   └── User.js              → 👤 Schema người dùng
├── services/
│   ├── categoryService.js   → 🔧 Logic CRUD danh mục
│   ├── productService.js    → 🔧 Logic CRUD sản phẩm (có kiểm tra trùng)
│   └── userService.js       → 🔧 Logic CRUD người dùng
├── controllers/
│   ├── categoryController.js → 🎮 Xử lý request danh mục
│   ├── productController.js  → 🎮 Xử lý request sản phẩm
│   └── userController.js     → 🎮 Xử lý request người dùng
├── routes/
│   ├── categoryRoutes.js    → 🛣️ Định tuyến danh mục
│   ├── productRoutes.js     → 🛣️ Định tuyến sản phẩm
│   └── userRoutes.js        → 🛣️ Định tuyến người dùng
└── middlewares/
    ├── validateCategory.js  → ✅ Validate danh mục
    ├── validateProduct.js   → ✅ Validate sản phẩm
    ├── validateUser.js      → ✅ Validate người dùng
    └── errorHandler.js      → ❌ Xử lý lỗi tập trung (có xử lý trùng lặp)
```

### 🤔 Tại sao cần cấu trúc này?

| Thư mục | Vai trò | Lý do tách riêng |
|---------|---------|------------------|
| `models/` | Định nghĩa cấu trúc dữ liệu | Thay đổi database chỉ sửa ở đây |
| `services/` | Logic nghiệp vụ | Tái sử dụng được, dễ test |
| `controllers/` | Xử lý HTTP | Tách biệt logic khỏi HTTP |
| `routes/` | Định tuyến URL | Dễ quản lý endpoints |
| `middlewares/` | Xử lý trung gian | Validate, auth, error handling |

---

## 🔄 Luồng Hoạt Động (Request Flow)

```
┌──────────┐    ┌──────────┐    ┌─────────────┐    ┌────────────┐    ┌───────────┐    ┌──────────┐
│  Client  │ → │  Routes  │ → │ Middlewares │ → │ Controller │ → │  Service  │ → │ Database │
│ (Postman)│    │ (URL)    │    │ (Validate)  │    │ (Request)  │    │ (Logic)   │    │(MongoDB) │
└──────────┘    └──────────┘    └─────────────┘    └────────────┘    └───────────┘    └──────────┘
      ↑                                                                                     │
      └─────────────────────────── Response (JSON) ←───────────────────────────────────────┘
```

### 📝 Giải thích chi tiết từng bước:

| Bước | Thành phần | Nhiệm vụ | Ví dụ |
|------|------------|----------|-------|
| 1 | **Client** | Gửi HTTP request | `POST /api/products` với body JSON |
| 2 | **Routes** | Nhận URL, chuyển đến đúng nơi | `/api/products` → `productController` |
| 3 | **Middlewares** | Kiểm tra dữ liệu trước | Validate name, price, category... |
| 4 | **Controller** | Xử lý request, gọi service | Nhận `req.body`, gọi `productService` |
| 5 | **Service** | Thực hiện logic nghiệp vụ | Kiểm tra trùng, lưu database |
| 6 | **Database** | Lưu trữ dữ liệu | MongoDB lưu document |
| 7 | **Response** | Trả kết quả về client | JSON với `success: true/false` |

---

## 📁 1. INDEX.JS - Entry Point

**Đường dẫn:** `src/index.js`

**Vai trò:** File khởi động chính - "Cửa vào" của ứng dụng

### 🤔 Tại sao cần file này?
- Là điểm khởi đầu khi chạy `npm start`
- Kết nối tất cả các thành phần lại với nhau
- Cấu hình middleware và routes

```javascript
// ══════════════════════════════════════════════════════════════
// 1. IMPORT THƯ VIỆN
// ══════════════════════════════════════════════════════════════
const express = require('express');        // Framework web - xương sống của API
const cors = require('cors');              // Cho phép request từ domain khác (React, Vue...)
const dotenv = require('dotenv');          // Đọc biến môi trường từ file .env
const path = require('path');              // Xử lý đường dẫn file

// ══════════════════════════════════════════════════════════════
// 2. IMPORT CÁC MODULE NỘI BỘ
// ══════════════════════════════════════════════════════════════
const connectDB = require('./config/db');           // Kết nối MongoDB
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middlewares/errorHandler');

// ══════════════════════════════════════════════════════════════
// 3. KHỞI TẠO APP
// ══════════════════════════════════════════════════════════════
dotenv.config();                          // Load biến từ .env
const app = express();

// ══════════════════════════════════════════════════════════════
// 4. CẤU HÌNH MIDDLEWARE (Thứ tự quan trọng!)
// ══════════════════════════════════════════════════════════════
app.use(cors());                          // 1. Cho phép Cross-Origin
app.use(express.json());                  // 2. Parse JSON body
app.use(express.static('public'));        // 3. Phục vụ file tĩnh (HTML, CSS, JS)

// ══════════════════════════════════════════════════════════════
// 5. KẾT NỐI DATABASE
// ══════════════════════════════════════════════════════════════
connectDB();

// ══════════════════════════════════════════════════════════════
// 6. ĐĂNG KÝ ROUTES (API endpoints)
// ══════════════════════════════════════════════════════════════
app.use('/api/categories', categoryRoutes);  // /api/categories/* → categoryRoutes
app.use('/api/products', productRoutes);     // /api/products/* → productRoutes
app.use('/api/users', userRoutes);           // /api/users/* → userRoutes

// ══════════════════════════════════════════════════════════════
// 7. ERROR HANDLER (Phải đặt CUỐI CÙNG!)
// ══════════════════════════════════════════════════════════════
app.use(errorHandler);

// ══════════════════════════════════════════════════════════════
// 8. KHỞI ĐỘNG SERVER
// ══════════════════════════════════════════════════════════════
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
```

### ⚠️ Lưu ý quan trọng về thứ tự:
```
1. cors()           ← Chạy đầu tiên
2. express.json()   ← Parse body trước khi routes xử lý
3. Routes           ← Xử lý logic
4. errorHandler     ← Bắt lỗi CUỐI CÙNG
```

---

## ⚙️ 2. CONFIG - Cấu Hình Database

**Đường dẫn:** `src/config/db.js`

**Vai trò:** Kết nối đến MongoDB

### 🤔 Tại sao cần file này?
- Tách biệt cấu hình database khỏi code chính
- Dễ thay đổi connection string (dev/prod)
- Tập trung xử lý lỗi kết nối

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Kết nối MongoDB sử dụng URI từ file .env
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Lỗi kết nối MongoDB:', error.message);
        process.exit(1);  // Thoát app nếu không kết nối được
    }
};

module.exports = connectDB;
```

### 📄 File .env - Biến môi trường
```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/techshop_db

# Server Port
PORT=3000
```

### 🤔 Tại sao dùng .env?
| Lý do | Giải thích |
|-------|------------|
| **Bảo mật** | Không push password lên Git |
| **Linh hoạt** | Dễ đổi config dev/staging/prod |
| **Chuẩn industry** | Mọi dự án đều dùng |

---

## 📋 3. MODELS - Định Nghĩa Cấu Trúc Dữ Liệu

**Đường dẫn:** `src/models/`

**Vai trò:** Định nghĩa "bảng" trong database (Schema) - Tương tự CREATE TABLE trong SQL

### 🤔 Tại sao cần Models?
- Định nghĩa cấu trúc dữ liệu rõ ràng
- Validation tự động (required, min, max...)
- Tạo quan hệ giữa các collection (ref)

---

### 📋 Category.js - Danh mục sản phẩm

```javascript
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    // ══════════════════════════════════════════════════════════
    // TÊN DANH MỤC
    // ══════════════════════════════════════════════════════════
    name: {
        type: String,                               // Kiểu: Chuỗi
        required: [true, 'Tên danh mục là bắt buộc'], // Bắt buộc + thông báo lỗi
        unique: true,                               // Không được trùng
        trim: true,                                 // Bỏ khoảng trắng đầu/cuối
        maxlength: [100, 'Tên không quá 100 ký tự'] // Giới hạn độ dài
    },
    
    // ══════════════════════════════════════════════════════════
    // SLUG - URL thân thiện
    // "Điện thoại" → "dien-thoai"
    // ══════════════════════════════════════════════════════════
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    
    // ══════════════════════════════════════════════════════════
    // MÔ TẢ
    // ══════════════════════════════════════════════════════════
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Mô tả không quá 500 ký tự']
    },
    
    // ══════════════════════════════════════════════════════════
    // TRẠNG THÁI HOẠT ĐỘNG
    // ══════════════════════════════════════════════════════════
    isActive: {
        type: Boolean,
        default: true  // Mặc định: hiển thị
    }
}, {
    timestamps: true  // Tự động thêm createdAt, updatedAt
});

// ══════════════════════════════════════════════════════════════
// MIDDLEWARE: Tự động tạo slug trước khi lưu
// ══════════════════════════════════════════════════════════════
categorySchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')  // Bỏ dấu tiếng Việt
            .replace(/đ/g, 'd')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

module.exports = mongoose.model('Category', categorySchema);
```

---

### 📦 Product.js - Sản phẩm (CÓ CHỐNG TRÙNG LẶP)

```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    // ══════════════════════════════════════════════════════════
    // THÔNG TIN CƠ BẢN
    // ══════════════════════════════════════════════════════════
    name: {
        type: String,
        required: [true, 'Tên sản phẩm là bắt buộc'],
        trim: true,
        maxlength: [200, 'Tên sản phẩm không quá 200 ký tự']
    },
    
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    
    description: {
        type: String,
        trim: true
    },
    
    // ══════════════════════════════════════════════════════════
    // GIÁ
    // ══════════════════════════════════════════════════════════
    price: {
        type: Number,
        required: [true, 'Giá sản phẩm là bắt buộc'],
        min: [0, 'Giá không được âm']
    },
    
    salePrice: {
        type: Number,
        min: [0, 'Giá khuyến mãi không được âm'],
        default: null  // null = không giảm giá
    },
    
    // ══════════════════════════════════════════════════════════
    // DANH MỤC - Liên kết với Category (Foreign Key)
    // ══════════════════════════════════════════════════════════
    category: {
        type: mongoose.Schema.Types.ObjectId,  // ID của Category
        ref: 'Category',                       // Tham chiếu đến model Category
        required: [true, 'Danh mục sản phẩm là bắt buộc']
    },
    
    // ══════════════════════════════════════════════════════════
    // THƯƠNG HIỆU
    // ══════════════════════════════════════════════════════════
    brand: {
        type: String,
        trim: true,
        required: [true, 'Thương hiệu là bắt buộc']
        // Ví dụ: Apple, Samsung, Dell, HP, Asus...
    },
    
    // ══════════════════════════════════════════════════════════
    // HÌNH ẢNH
    // ══════════════════════════════════════════════════════════
    images: [{
        type: String  // Mảng URL hình ảnh
    }],
    
    // ══════════════════════════════════════════════════════════
    // THÔNG SỐ KỸ THUẬT
    // ══════════════════════════════════════════════════════════
    specifications: {
        screen: String,      // Màn hình: "6.7 inch OLED"
        processor: String,   // CPU: "A17 Pro"
        ram: String,         // RAM: "8GB"
        storage: String,     // Bộ nhớ: "256GB"
        battery: String,     // Pin: "4422mAh"
        camera: String,      // Camera: "48MP + 12MP"
        gpu: String,         // Card đồ họa (laptop)
        os: String,          // Hệ điều hành: "iOS 17"
        weight: String,      // Trọng lượng: "221g"
        color: String        // Màu sắc: "Titan Đen"
    },
    
    // ══════════════════════════════════════════════════════════
    // TỒN KHO & BÁN HÀNG
    // ══════════════════════════════════════════════════════════
    stock: {
        type: Number,
        required: [true, 'Số lượng tồn kho là bắt buộc'],
        min: [0, 'Số lượng không được âm'],
        default: 0
    },
    
    sold: {
        type: Number,
        default: 0  // Số lượng đã bán
    },
    
    // ══════════════════════════════════════════════════════════
    // ĐÁNH GIÁ
    // ══════════════════════════════════════════════════════════
    rating: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        count: {
            type: Number,
            default: 0
        }
    },
    
    // ══════════════════════════════════════════════════════════
    // TRẠNG THÁI
    // ══════════════════════════════════════════════════════════
    isActive: {
        type: Boolean,
        default: true
    },
    
    isFeatured: {
        type: Boolean,
        default: false  // Sản phẩm nổi bật
    }
}, {
    timestamps: true
});

// ══════════════════════════════════════════════════════════════
// MIDDLEWARE: Tự động tạo slug từ name + timestamp (để unique)
// ══════════════════════════════════════════════════════════════
productSchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            + '-' + Date.now();  // Thêm timestamp để unique
    }
    next();
});

// ══════════════════════════════════════════════════════════════
// INDEX - Tối ưu tìm kiếm
// ══════════════════════════════════════════════════════════════
productSchema.index({ name: 'text', description: 'text', brand: 'text' }); // Full-text search
productSchema.index({ category: 1, isActive: 1 });  // Lọc theo danh mục
productSchema.index({ price: 1 });                   // Lọc theo giá

// ══════════════════════════════════════════════════════════════
// 🆕 COMPOUND UNIQUE INDEX - CHỐNG TRÙNG LẶP SẢN PHẨM
// ══════════════════════════════════════════════════════════════
// Ngăn chặn sản phẩm có cùng: tên + thương hiệu + danh mục
productSchema.index({ name: 1, brand: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);
```

### 🎯 Giải thích Compound Unique Index:

```javascript
productSchema.index({ name: 1, brand: 1, category: 1 }, { unique: true });
```

| Trường hợp | name | brand | category | Kết quả |
|------------|------|-------|----------|---------|
| Sản phẩm 1 | iPhone 15 | Apple | Điện thoại | ✅ Cho phép |
| Sản phẩm 2 | iPhone 15 | Apple | Điện thoại | ❌ TRÙNG! |
| Sản phẩm 3 | iPhone 15 | **Samsung** | Điện thoại | ✅ Cho phép (khác brand) |
| Sản phẩm 4 | iPhone 15 | Apple | **Tablet** | ✅ Cho phép (khác category) |

---

## 🛣️ 4. ROUTES - Định Tuyến URL

**Đường dẫn:** `src/routes/`

**Vai trò:** Map URL → Controller function (như bản đồ chỉ đường)

### 🤔 Tại sao cần Routes?
- Tổ chức endpoints rõ ràng
- Áp dụng middleware cho từng route
- Dễ maintain và mở rộng

### productRoutes.js

```javascript
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const validateProduct = require('../middlewares/validateProduct');

/**
 * Product Routes
 * Base: /api/products
 */

// ══════════════════════════════════════════════════════════════
// READ - Lấy dữ liệu
// ══════════════════════════════════════════════════════════════
router.get('/', productController.getAllProducts);           // GET /api/products
router.get('/featured', productController.getFeaturedProducts); // GET /api/products/featured
router.get('/sale', productController.getProductsOnSale);    // GET /api/products/sale
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProductById);        // GET /api/products/:id

// ══════════════════════════════════════════════════════════════
// CREATE - Tạo mới (có validateProduct middleware)
// ══════════════════════════════════════════════════════════════
router.post('/', validateProduct, productController.createProduct);

// ══════════════════════════════════════════════════════════════
// UPDATE - Cập nhật (có validateProduct middleware)
// ══════════════════════════════════════════════════════════════
router.put('/:id', validateProduct, productController.updateProduct);

// ══════════════════════════════════════════════════════════════
// DELETE - Xóa
// ══════════════════════════════════════════════════════════════
router.delete('/:id', productController.deleteProduct);

module.exports = router;
```

### 📊 Bảng tổng hợp Routes:

| Method | URL | Middleware | Controller | Mô tả |
|--------|-----|------------|------------|-------|
| GET | `/api/products` | - | `getAllProducts` | Lấy tất cả (có filter, pagination) |
| GET | `/api/products/:id` | - | `getProductById` | Lấy theo ID |
| GET | `/api/products/featured` | - | `getFeaturedProducts` | Sản phẩm nổi bật |
| POST | `/api/products` | `validateProduct` | `createProduct` | Tạo mới |
| PUT | `/api/products/:id` | `validateProduct` | `updateProduct` | Cập nhật |
| DELETE | `/api/products/:id` | - | `deleteProduct` | Xóa |

---

## ✅ 5. MIDDLEWARES - Xử Lý Trung Gian

**Đường dẫn:** `src/middlewares/`

**Vai trò:** Code chạy TRƯỚC hoặc SAU Controller

### 🤔 Tại sao cần Middleware?
- **Validate** dữ liệu đầu vào
- **Authentication** kiểm tra đăng nhập
- **Error handling** xử lý lỗi tập trung
- **Logging** ghi log request

---

### validateProduct.js - Kiểm tra dữ liệu sản phẩm

```javascript
/**
 * Middleware Validation - Product
 * Chạy TRƯỚC Controller để kiểm tra dữ liệu đầu vào
 */
const validateProduct = (req, res, next) => {
    const { name, price, category, brand, stock } = req.body;
    const errors = [];

    // ══════════════════════════════════════════════════════════
    // VALIDATE TÊN SẢN PHẨM
    // ══════════════════════════════════════════════════════════
    if (!name || name.trim() === '') {
        errors.push('Tên sản phẩm là bắt buộc');
    } else if (name.length > 200) {
        errors.push('Tên sản phẩm không quá 200 ký tự');
    }

    // ══════════════════════════════════════════════════════════
    // VALIDATE GIÁ
    // ══════════════════════════════════════════════════════════
    if (price === undefined || price === null) {
        errors.push('Giá sản phẩm là bắt buộc');
    } else if (isNaN(price) || Number(price) < 0) {
        errors.push('Giá sản phẩm phải là số dương');
    }

    // ══════════════════════════════════════════════════════════
    // VALIDATE DANH MỤC
    // ══════════════════════════════════════════════════════════
    if (!category || category.trim() === '') {
        errors.push('Danh mục sản phẩm là bắt buộc');
    }

    // ══════════════════════════════════════════════════════════
    // VALIDATE THƯƠNG HIỆU
    // ══════════════════════════════════════════════════════════
    if (!brand || brand.trim() === '') {
        errors.push('Thương hiệu là bắt buộc');
    }

    // ══════════════════════════════════════════════════════════
    // VALIDATE TỒN KHO
    // ══════════════════════════════════════════════════════════
    if (stock !== undefined && (isNaN(stock) || Number(stock) < 0)) {
        errors.push('Số lượng tồn kho phải là số không âm');
    }

    // ══════════════════════════════════════════════════════════
    // TRẢ VỀ LỖI HOẶC TIẾP TỤC
    // ══════════════════════════════════════════════════════════
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }

    next();  // Không lỗi → Chuyển đến Controller
};

module.exports = validateProduct;
```

### 📊 Luồng Middleware:

```
Request → validateProduct → Có lỗi? 
                              ├── ❌ CÓ → Trả về 400 Bad Request (dừng lại)
                              └── ✅ KHÔNG → next() → Controller (tiếp tục)
```

---

### errorHandler.js - Xử lý lỗi tập trung (CÓ XỬ LÝ TRÙNG LẶP)

```javascript
/**
 * Error Handler Middleware - Xử lý tất cả lỗi tập trung
 * ⚠️ PHẢI đặt CUỐI CÙNG trong chuỗi middleware
 */
const errorHandler = (err, req, res, next) => {
    console.error('❌ Error:', err);

    // ══════════════════════════════════════════════════════════
    // LỖI MONGOOSE VALIDATION
    // Khi dữ liệu không đúng schema
    // ══════════════════════════════════════════════════════════
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({
            success: false,
            message: 'Lỗi validation',
            errors: messages
        });
    }

    // ══════════════════════════════════════════════════════════
    // LỖI MONGOOSE CAST ERROR
    // Khi ID không đúng định dạng ObjectId
    // ══════════════════════════════════════════════════════════
    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'ID không hợp lệ'
        });
    }

    // ══════════════════════════════════════════════════════════
    // 🆕 LỖI DUPLICATE KEY - TRÙNG LẶP DỮ LIỆU
    // ══════════════════════════════════════════════════════════
    if (err.code === 11000) {
        const fields = Object.keys(err.keyValue);
        
        // Trường hợp 1: Trùng lặp sản phẩm (compound index)
        if (fields.includes('name') && fields.includes('brand') && fields.includes('category')) {
            return res.status(400).json({
                success: false,
                message: 'Sản phẩm đã tồn tại (trùng tên, thương hiệu và danh mục)',
                duplicateFields: err.keyValue
            });
        }
        
        // Trường hợp 2: Trùng lặp đơn lẻ (email, slug...)
        const field = fields[0];
        return res.status(400).json({
            success: false,
            message: `${field} đã tồn tại trong hệ thống`
        });
    }

    // ══════════════════════════════════════════════════════════
    // LỖI MẶC ĐỊNH
    // ══════════════════════════════════════════════════════════
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Lỗi server nội bộ'
    });
};

module.exports = errorHandler;
```

### 📊 Các loại lỗi được xử lý:

| Lỗi | Mã code | Nguyên nhân | Response |
|-----|---------|-------------|----------|
| `ValidationError` | 400 | Schema validation fail | `Lỗi validation` + danh sách lỗi |
| `CastError` | 400 | ID không đúng format | `ID không hợp lệ` |
| `11000` (Duplicate) | 400 | Trùng unique field | `Sản phẩm đã tồn tại...` |
| Lỗi khác | 500 | Lỗi server | `Lỗi server nội bộ` |

---

## 🎮 6. CONTROLLERS - Xử Lý Request/Response

**Đường dẫn:** `src/controllers/`

**Vai trò:** Nhận request → Gọi service → Trả response

### 🤔 Tại sao cần Controllers?
- Xử lý HTTP request/response
- Không chứa logic nghiệp vụ (để trong Service)
- Dễ test và maintain

### productController.js

```javascript
const productService = require('../services/productService');

const productController = {
    // ═══════════════════════════════════════════════════════════
    // CREATE - Tạo sản phẩm mới
    // POST /api/products
    // ═══════════════════════════════════════════════════════════
    createProduct: async (req, res, next) => {
        try {
            // 1. Lấy dữ liệu từ request body
            const productData = req.body;
            
            // 2. Gọi service để tạo sản phẩm
            //    Service sẽ kiểm tra trùng lặp trước khi lưu
            const product = await productService.createProduct(productData);
            
            // 3. Trả về response thành công
            res.status(201).json({
                success: true,
                message: 'Tạo sản phẩm thành công',
                data: product
            });
        } catch (error) {
            // 4. Chuyển lỗi đến errorHandler
            next(error);
        }
    },

    // ═══════════════════════════════════════════════════════════
    // READ ALL - Lấy tất cả sản phẩm (có filter & pagination)
    // GET /api/products?page=1&limit=10&brand=Apple&minPrice=10000000
    // ═══════════════════════════════════════════════════════════
    getAllProducts: async (req, res, next) => {
        try {
            // req.query chứa các tham số từ URL
            // VD: ?page=1&brand=Apple → { page: '1', brand: 'Apple' }
            const result = await productService.getAllProducts(req.query);
            
            res.status(200).json({
                success: true,
                ...result  // { products, pagination }
            });
        } catch (error) {
            next(error);
        }
    },

    // ═══════════════════════════════════════════════════════════
    // READ ONE - Lấy sản phẩm theo ID
    // GET /api/products/:id
    // ═══════════════════════════════════════════════════════════
    getProductById: async (req, res, next) => {
        try {
            // req.params.id lấy từ URL: /api/products/123 → id = 123
            const product = await productService.getProductById(req.params.id);
            
            // Không tìm thấy → 404
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy sản phẩm'
                });
            }

            res.status(200).json({
                success: true,
                data: product
            });
        } catch (error) {
            next(error);
        }
    },

    // ═══════════════════════════════════════════════════════════
    // UPDATE - Cập nhật sản phẩm
    // PUT /api/products/:id
    // ═══════════════════════════════════════════════════════════
    updateProduct: async (req, res, next) => {
        try {
            const id = req.params.id;
            const updateData = req.body;
            
            // Service sẽ kiểm tra trùng lặp khi cập nhật
            const product = await productService.updateProduct(id, updateData);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy sản phẩm'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Cập nhật sản phẩm thành công',
                data: product
            });
        } catch (error) {
            next(error);
        }
    },

    // ═══════════════════════════════════════════════════════════
    // DELETE - Xóa sản phẩm
    // DELETE /api/products/:id
    // ═══════════════════════════════════════════════════════════
    deleteProduct: async (req, res, next) => {
        try {
            const product = await productService.deleteProduct(req.params.id);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy sản phẩm'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Xóa sản phẩm thành công',
                data: product
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = productController;
```

---

## 🔧 7. SERVICES - Logic Nghiệp Vụ

**Đường dẫn:** `src/services/`

**Vai trò:** Chứa logic nghiệp vụ, thao tác với Database

### 🤔 Tại sao cần Services?
- Tách logic khỏi Controller
- Tái sử dụng được (nhiều controller có thể dùng chung)
- Dễ test (không cần mock HTTP)
- Nếu đổi database, chỉ sửa Service

### productService.js (CÓ KIỂM TRA TRÙNG LẶP)

```javascript
const Product = require('../models/Product');

const productService = {
    // ═══════════════════════════════════════════════════════════
    // 🆕 CHECK DUPLICATE - Kiểm tra sản phẩm trùng lặp
    // ═══════════════════════════════════════════════════════════
    checkDuplicateProduct: async (name, brand, category, excludeId = null) => {
        const query = { name, brand, category };
        
        // Nếu có excludeId, loại trừ sản phẩm đó (dùng khi update)
        if (excludeId) {
            query._id = { $ne: excludeId };  // $ne = not equal
        }
        
        return await Product.findOne(query);
    },

    // ═══════════════════════════════════════════════════════════
    // CREATE - Tạo sản phẩm mới
    // ═══════════════════════════════════════════════════════════
    createProduct: async (productData) => {
        // 🆕 Bước 1: Kiểm tra trùng lặp TRƯỚC khi tạo
        const existingProduct = await productService.checkDuplicateProduct(
            productData.name,
            productData.brand,
            productData.category
        );
        
        // Nếu đã tồn tại → Throw error
        if (existingProduct) {
            const error = new Error('Sản phẩm đã tồn tại với cùng tên, thương hiệu và danh mục');
            error.statusCode = 400;
            error.existingProduct = existingProduct;
            throw error;
        }
        
        // Bước 2: Tạo sản phẩm mới
        const product = new Product(productData);
        return await product.save();
    },

    // ═══════════════════════════════════════════════════════════
    // READ ALL - Lấy tất cả với filter và pagination
    // ═══════════════════════════════════════════════════════════
    getAllProducts: async (options = {}) => {
        const {
            page = 1,
            limit = 10,
            category,
            brand,
            minPrice,
            maxPrice,
            isActive = true,
            isFeatured,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search
        } = options;

        // Build filter query
        const filter = {};
        
        if (isActive !== undefined) filter.isActive = isActive;
        if (category) filter.category = category;
        if (brand) filter.brand = new RegExp(brand, 'i');  // Không phân biệt hoa/thường
        if (isFeatured !== undefined) filter.isFeatured = isFeatured;
        
        // Lọc theo khoảng giá
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);  // >= minPrice
            if (maxPrice) filter.price.$lte = Number(maxPrice);  // <= maxPrice
        }

        // Tìm kiếm text
        if (search) {
            filter.$text = { $search: search };
        }

        // Sắp xếp
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

        // Pagination
        const skip = (page - 1) * limit;
        
        // Thực thi query
        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate('category', 'name slug')  // Lấy thông tin category
                .sort(sort)
                .skip(skip)
                .limit(Number(limit)),
            Product.countDocuments(filter)
        ]);

        return {
            products,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / limit),
                totalProducts: total,
                limit: Number(limit)
            }
        };
    },

    // ═══════════════════════════════════════════════════════════
    // READ ONE - Lấy theo ID
    // ═══════════════════════════════════════════════════════════
    getProductById: async (id) => {
        return await Product.findById(id).populate('category', 'name slug');
    },

    // ═══════════════════════════════════════════════════════════
    // UPDATE - Cập nhật sản phẩm
    // ═══════════════════════════════════════════════════════════
    updateProduct: async (id, updateData) => {
        // 🆕 Kiểm tra trùng lặp khi cập nhật
        if (updateData.name || updateData.brand || updateData.category) {
            const currentProduct = await Product.findById(id);
            
            if (currentProduct) {
                // Lấy giá trị mới hoặc giữ nguyên giá trị cũ
                const checkName = updateData.name || currentProduct.name;
                const checkBrand = updateData.brand || currentProduct.brand;
                const checkCategory = updateData.category || currentProduct.category;
                
                // Kiểm tra, loại trừ chính sản phẩm đang cập nhật
                const existingProduct = await productService.checkDuplicateProduct(
                    checkName,
                    checkBrand,
                    checkCategory,
                    id  // excludeId
                );
                
                if (existingProduct) {
                    const error = new Error('Sản phẩm khác đã tồn tại với cùng tên, thương hiệu và danh mục');
                    error.statusCode = 400;
                    error.existingProduct = existingProduct;
                    throw error;
                }
            }
        }
        
        return await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('category', 'name slug');
    },

    // ═══════════════════════════════════════════════════════════
    // DELETE - Xóa sản phẩm
    // ═══════════════════════════════════════════════════════════
    deleteProduct: async (id) => {
        return await Product.findByIdAndDelete(id);
    },

    // ═══════════════════════════════════════════════════════════
    // GET Featured Products - Sản phẩm nổi bật
    // ═══════════════════════════════════════════════════════════
    getFeaturedProducts: async (limit = 10) => {
        return await Product.find({ isActive: true, isFeatured: true })
            .populate('category', 'name slug')
            .sort({ createdAt: -1 })
            .limit(limit);
    },

    // ═══════════════════════════════════════════════════════════
    // GET Products on Sale - Sản phẩm đang giảm giá
    // ═══════════════════════════════════════════════════════════
    getProductsOnSale: async (limit = 10) => {
        return await Product.find({
            isActive: true,
            salePrice: { $ne: null, $gt: 0 }  // salePrice != null và > 0
        })
            .populate('category', 'name slug')
            .sort({ createdAt: -1 })
            .limit(limit);
    }
};

module.exports = productService;
```

---

## 🛡️ 8. CHỐNG TRÙNG LẶP SẢN PHẨM - TÍNH NĂNG MỚI

### 🤔 Vấn đề:
Khi người dùng thêm 2 sản phẩm giống hệt nhau:
- Cùng **tên**: "iPhone 15 Pro Max"
- Cùng **thương hiệu**: "Apple"
- Cùng **danh mục**: "Điện thoại"

→ Gây **dữ liệu trùng lặp**, khó quản lý.

### ✅ Giải pháp: 3 lớp bảo vệ

```
┌─────────────────────────────────────────────────────────────────────┐
│                    3 LỚP CHỐNG TRÙNG LẶP                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Lớp 1: SERVICE LAYER (productService.js)                          │
│  ├── checkDuplicateProduct() - Kiểm tra trước khi tạo/cập nhật     │
│  ├── Trả về thông báo lỗi RÕ RÀNG cho user                         │
│  └── Ngăn chặn TRƯỚC khi đến database                              │
│                                                                     │
│  Lớp 2: DATABASE LAYER (Product.js - Compound Index)               │
│  ├── productSchema.index({ name, brand, category }, { unique })    │
│  ├── MongoDB tự động reject nếu trùng                              │
│  └── Backup nếu lớp 1 bị bypass                                    │
│                                                                     │
│  Lớp 3: ERROR HANDLER (errorHandler.js)                            │
│  ├── Xử lý lỗi 11000 (Duplicate Key)                               │
│  ├── Phân biệt lỗi compound vs single field                        │
│  └── Trả về response thân thiện                                    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 📊 So sánh các trường hợp:

| STT | Tên | Thương hiệu | Danh mục | Kết quả |
|-----|-----|-------------|----------|---------|
| 1 | iPhone 15 | Apple | Điện thoại | ✅ Tạo thành công |
| 2 | iPhone 15 | Apple | Điện thoại | ❌ **Trùng lặp!** |
| 3 | iPhone 15 | **Samsung** | Điện thoại | ✅ Cho phép (khác brand) |
| 4 | iPhone 15 | Apple | **Tablet** | ✅ Cho phép (khác category) |
| 5 | **Galaxy S24** | Apple | Điện thoại | ✅ Cho phép (khác name) |

### 📝 Response khi trùng lặp:

```json
{
    "success": false,
    "message": "Sản phẩm đã tồn tại với cùng tên, thương hiệu và danh mục"
}
```

### 🔧 Code chi tiết:

#### Lớp 1: Service Layer
```javascript
// productService.js
checkDuplicateProduct: async (name, brand, category, excludeId = null) => {
    const query = { name, brand, category };
    if (excludeId) {
        query._id = { $ne: excludeId };  // Loại trừ khi update
    }
    return await Product.findOne(query);
}
```

#### Lớp 2: Database Layer
```javascript
// Product.js
productSchema.index({ name: 1, brand: 1, category: 1 }, { unique: true });
```

#### Lớp 3: Error Handler
```javascript
// errorHandler.js
if (err.code === 11000) {
    const fields = Object.keys(err.keyValue);
    
    if (fields.includes('name') && fields.includes('brand') && fields.includes('category')) {
        return res.status(400).json({
            success: false,
            message: 'Sản phẩm đã tồn tại (trùng tên, thương hiệu và danh mục)'
        });
    }
}
```

---

## 📊 BẢNG TỔNG HỢP CRUD

### Category API

| CRUD | HTTP | URL | Middleware | Controller | Service |
|------|------|-----|------------|------------|---------|
| **C**reate | POST | `/api/categories` | `validateCategory` | `createCategory` | `createCategory` |
| **R**ead All | GET | `/api/categories` | - | `getAllCategories` | `getAllCategories` |
| **R**ead One | GET | `/api/categories/:id` | - | `getCategoryById` | `getCategoryById` |
| **R**ead Slug | GET | `/api/categories/slug/:slug` | - | `getCategoryBySlug` | `getCategoryBySlug` |
| **U**pdate | PUT | `/api/categories/:id` | `validateCategory` | `updateCategory` | `updateCategory` |
| **D**elete | DELETE | `/api/categories/:id` | - | `deleteCategory` | `deleteCategory` |

### Product API

| CRUD | HTTP | URL | Middleware | Mô tả |
|------|------|-----|------------|-------|
| **C**reate | POST | `/api/products` | `validateProduct` | Tạo sản phẩm (có check trùng) |
| **R**ead All | GET | `/api/products` | - | Lấy tất cả (có filter & pagination) |
| **R**ead One | GET | `/api/products/:id` | - | Lấy theo ID |
| **R**ead Slug | GET | `/api/products/slug/:slug` | - | Lấy theo slug |
| **R**ead Featured | GET | `/api/products/featured` | - | Sản phẩm nổi bật |
| **R**ead Sale | GET | `/api/products/sale` | - | Sản phẩm đang giảm giá |
| **R**ead by Category | GET | `/api/products/category/:id` | - | Lấy theo danh mục |
| **U**pdate | PUT | `/api/products/:id` | `validateProduct` | Cập nhật (có check trùng) |
| **D**elete | DELETE | `/api/products/:id` | - | Xóa sản phẩm |

### User API

| CRUD | HTTP | URL | Middleware | Mô tả |
|------|------|-----|------------|-------|
| **C**reate | POST | `/api/users` | `validateUser` | Tạo user |
| **R**ead All | GET | `/api/users` | - | Lấy tất cả users |
| **R**ead One | GET | `/api/users/:id` | - | Lấy theo ID |
| **U**pdate | PUT | `/api/users/:id` | `validateUser` | Cập nhật user |
| **D**elete | DELETE | `/api/users/:id` | - | Xóa user |

---

## 🧪 TEST API VỚI POSTMAN

### 1. Tạo danh mục mới
```http
POST http://localhost:3000/api/categories
Content-Type: application/json

{
    "name": "Điện thoại",
    "description": "Smartphone các loại"
}
```

**Response thành công:**
```json
{
    "success": true,
    "message": "Tạo danh mục thành công",
    "data": {
        "_id": "...",
        "name": "Điện thoại",
        "slug": "dien-thoai",
        "createdAt": "..."
    }
}
```

### 2. Tạo sản phẩm mới
```http
POST http://localhost:3000/api/products
Content-Type: application/json

{
    "name": "iPhone 15 Pro Max",
    "price": 34990000,
    "category": "ID_DANH_MỤC",
    "brand": "Apple",
    "stock": 50,
    "specifications": {
        "screen": "6.7 inch OLED",
        "processor": "A17 Pro",
        "ram": "8GB",
        "storage": "256GB"
    }
}
```

### 3. 🆕 Test trùng lặp sản phẩm
```http
POST http://localhost:3000/api/products
Content-Type: application/json

{
    "name": "iPhone 15 Pro Max",
    "price": 35990000,
    "category": "ID_DANH_MỤC",
    "brand": "Apple",
    "stock": 100
}
```

**Response lỗi trùng lặp:**
```json
{
    "success": false,
    "message": "Sản phẩm đã tồn tại với cùng tên, thương hiệu và danh mục"
}
```

### 4. Lấy sản phẩm với filter
```http
GET http://localhost:3000/api/products?page=1&limit=10&brand=Apple&minPrice=10000000&maxPrice=50000000
```

**Response:**
```json
{
    "success": true,
    "products": [...],
    "pagination": {
        "currentPage": 1,
        "totalPages": 3,
        "totalProducts": 25,
        "limit": 10
    }
}
```

### 5. Cập nhật sản phẩm
```http
PUT http://localhost:3000/api/products/ID_SAN_PHAM
Content-Type: application/json

{
    "price": 32990000,
    "stock": 45
}
```

### 6. Xóa sản phẩm
```http
DELETE http://localhost:3000/api/products/ID_SAN_PHAM
```

---

## 🚀 CÁCH CHẠY PROJECT

### Yêu cầu:
- Node.js >= 18
- MongoDB (local hoặc Atlas)

### Các bước:

```bash
# 1. Di chuyển vào thư mục
cd d:\API\API

# 2. Cài đặt dependencies
npm install

# 3. Tạo file .env (nếu chưa có)
# Nội dung:
# MONGODB_URI=mongodb://localhost:27017/techshop_db
# PORT=3000

# 4. Chạy development mode (auto-reload)
npm run dev

# 5. Hoặc chạy production
npm start

# 6. (Optional) Chạy seed data
node src/seed.js
```

**Kết quả:**
```
✅ MongoDB Connected: localhost
🚀 Server đang chạy tại http://localhost:3000
📦 API Categories: http://localhost:3000/api/categories
📱 API Products: http://localhost:3000/api/products
👤 API Users: http://localhost:3000/api/users
```

---

## ❓ CÂU HỎI THƯỜNG GẶP

### Q1: Tại sao phải tách thành nhiều layer (routes, controllers, services)?

**A:** Theo nguyên tắc **Separation of Concerns** (Tách biệt mối quan tâm):

| Layer | Nhiệm vụ | Lợi ích |
|-------|----------|---------|
| **Routes** | Định tuyến URL | Thay đổi URL không ảnh hưởng logic |
| **Controllers** | Xử lý HTTP | Dễ thay đổi response format |
| **Services** | Logic nghiệp vụ | Tái sử dụng, dễ test |

**Ví dụ:** Nếu muốn đổi từ MongoDB → PostgreSQL, chỉ cần sửa **Service**, không đụng đến Controller hay Routes.

---

### Q2: Middleware là gì? Hoạt động như thế nào?

**A:** Middleware là function chạy **TRƯỚC** hoặc **SAU** controller:

```
Request → Middleware 1 → Middleware 2 → Controller → Response
                ↓              ↓
           (validate)    (check auth)
```

**Các loại middleware phổ biến:**
- `validateProduct` - Kiểm tra dữ liệu đầu vào
- `auth` - Kiểm tra đăng nhập
- `errorHandler` - Xử lý lỗi tập trung

---

### Q3: `async/await` là gì?

**A:** Cách viết code bất đồng bộ dễ đọc hơn:

```javascript
// ❌ Callback hell
Category.find({}, (err, data) => {
    if (err) { /* handle error */ }
    Product.find({}, (err2, data2) => {
        // ...nested callbacks
    });
});

// ✅ Với async/await
const categories = await Category.find({});
const products = await Product.find({});
```

---

### Q4: `next(error)` là gì?

**A:** Chuyển lỗi đến middleware xử lý lỗi:

```javascript
// Thay vì viết try-catch và handle error ở mọi nơi:
try {
    // ...
} catch (error) {
    res.status(500).json({ message: error.message });  // ❌ Lặp code
}

// Dùng next(error) để chuyển đến errorHandler:
try {
    // ...
} catch (error) {
    next(error);  // ✅ errorHandler sẽ xử lý tập trung
}
```

---

### Q5: Compound Index là gì? Tại sao cần?

**A:** Index kết hợp nhiều field để đảm bảo tính duy nhất:

```javascript
// Single index - Chỉ check 1 field
productSchema.index({ name: 1 }, { unique: true });
// → Không thể có 2 sản phẩm cùng tên (quá strict!)

// Compound index - Check kết hợp nhiều field
productSchema.index({ name: 1, brand: 1, category: 1 }, { unique: true });
// → Cho phép: iPhone 15 (Apple) và iPhone 15 (Samsung)
// → Chặn: 2 cái iPhone 15 (Apple) trong cùng danh mục
```

---

### Q6: Populate là gì?

**A:** Lấy thông tin từ collection liên kết (như JOIN trong SQL):

```javascript
// Không có populate - Chỉ trả về ID
{ name: "iPhone 15", category: "507f1f77bcf86cd799439011" }

// Có populate - Trả về object đầy đủ
{ 
    name: "iPhone 15", 
    category: { 
        _id: "507f1f77bcf86cd799439011",
        name: "Điện thoại",
        slug: "dien-thoai"
    }
}
```

---

## 📚 TÀI LIỆU THAM KHẢO

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [Sequelize Documentation](https://sequelize.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## 🐘 CHUYỂN ĐỔI SANG POSTGRESQL

Phần này hướng dẫn cách chuyển từ **MongoDB + Mongoose** sang **PostgreSQL + Sequelize**.

### 📊 So Sánh Tổng Quan

| Khía cạnh | MongoDB | PostgreSQL |
|-----------|---------|------------|
| **Loại DB** | NoSQL (Document) | SQL (Relational) |
| **ORM/ODM** | Mongoose | Sequelize |
| **ID mặc định** | `_id` (ObjectId - string 24 ký tự) | `id` (Integer auto-increment) |
| **Quan hệ** | Reference (`ref`) + populate() | Foreign Key + include |
| **Schema** | Flexible (có thể thêm field bất kỳ) | Strict (cột cố định) |
| **Packages** | `mongoose` | `sequelize`, `pg`, `pg-hstore` |

---

### 📦 Bước 1: Cài Đặt Packages

```bash
# Gỡ mongoose
npm uninstall mongoose

# Cài sequelize và driver PostgreSQL
npm install sequelize pg pg-hstore
```

**Giải thích:**
- `sequelize` - ORM hỗ trợ nhiều SQL databases
- `pg` - PostgreSQL driver cho Node.js
- `pg-hstore` - Serialize/deserialize JSON trong PostgreSQL

---

### ⚙️ Bước 2: Cấu Hình Kết Nối

#### File `.env`

**MongoDB (trước):**
```env
MONGODB_URI=mongodb://localhost:27017/techshop_db
PORT=3000
```

**PostgreSQL (sau):**
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=techshop_db
DB_USER=postgres
DB_PASSWORD=your_password_here
PORT=3000
```

#### File `config/db.js`

**MongoDB (Mongoose):**
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Lỗi kết nối MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
```

**PostgreSQL (Sequelize):**
```javascript
const { Sequelize } = require('sequelize');

// Khởi tạo Sequelize với cấu hình chi tiết
const sequelize = new Sequelize(
    process.env.DB_NAME,      // Tên database
    process.env.DB_USER,      // Username
    process.env.DB_PASSWORD,  // Password
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',      // Loại database
        logging: false,           // Tắt log SQL (bật = console.log)
        pool: {
            max: 5,               // Max connections
            min: 0,
            acquire: 30000,       // Timeout khi lấy connection
            idle: 10000           // Thời gian idle trước khi release
        }
    }
);

const connectDB = async () => {
    try {
        // Test connection
        await sequelize.authenticate();
        console.log('✅ Đã kết nối PostgreSQL thành công!');
        
        // Sync models → Tạo bảng nếu chưa có
        await sequelize.sync({ alter: true });
        console.log('✅ Đã đồng bộ tất cả models');
    } catch (error) {
        console.error('❌ Không thể kết nối PostgreSQL:', error.message);
        process.exit(1);
    }
};

// Export cả sequelize instance và hàm connect
module.exports = { sequelize, connectDB };
```

**Khác biệt chính:**
| MongoDB | PostgreSQL | Giải thích |
|---------|------------|------------|
| `mongoose.connect(URI)` | `sequelize.authenticate()` | Cách test kết nối |
| Tự động tạo collection | `sequelize.sync()` | Phải sync để tạo bảng |
| 1 connection string | Nhiều params riêng | Host, port, user, password tách biệt |

---

### 📋 Bước 3: Định Nghĩa Models

#### So sánh cú pháp Schema/Model

| Mongoose | Sequelize | Ý nghĩa |
|----------|-----------|---------|
| `type: String` | `type: DataTypes.STRING` | Kiểu chuỗi |
| `type: Number` | `type: DataTypes.INTEGER` hoặc `DECIMAL` | Kiểu số |
| `type: Boolean` | `type: DataTypes.BOOLEAN` | True/False |
| `type: Date` | `type: DataTypes.DATE` | Ngày tháng |
| `required: true` | `allowNull: false` | Bắt buộc nhập |
| `default: true` | `defaultValue: true` | Giá trị mặc định |
| `unique: true` | `unique: true` | Không trùng lặp |
| `ref: 'Category'` | `references: { model: 'categories' }` | Foreign key |
| `pre('save', fn)` | `hooks: { beforeSave: fn }` | Lifecycle hooks |

#### Category Model

**MongoDB (Mongoose):**
```javascript
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên danh mục là bắt buộc'],
        unique: true,
        trim: true,
        maxlength: [100, 'Tên danh mục không quá 100 ký tự']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Mô tả không quá 500 ký tự']
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Hook tạo slug trước khi save
categorySchema.pre('save', function(next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

module.exports = mongoose.model('Category', categorySchema);
```

**PostgreSQL (Sequelize):**
```javascript
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Category = sequelize.define('Category', {
    // PostgreSQL cần định nghĩa ID tường minh
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),    // Có thể định kích thước
        allowNull: false,               // = required: true
        unique: true,
        validate: {
            notEmpty: { msg: 'Tên danh mục là bắt buộc' },
            len: { args: [1, 100], msg: 'Tên không quá 100 ký tự' }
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
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'    // Tên cột trong DB (snake_case)
    }
}, {
    tableName: 'categories',      // Tên bảng trong database
    timestamps: true,
    createdAt: 'created_at',      // Map camelCase → snake_case
    updatedAt: 'updated_at',
    hooks: {
        // Hook tạo slug
        beforeSave: (category) => {
            if (category.changed('name') || !category.slug) {
                category.slug = category.name
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/đ/g, 'd')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
            }
        }
    }
});

module.exports = Category;
```

#### Product Model

**MongoDB (Mongoose):**
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, default: null },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',        // Reference đến Category
        required: true
    },
    brand: { type: String, required: true },
    images: [{ type: String }],
    specifications: {
        screen: String,
        processor: String,
        ram: String,
        storage: String
    },
    stock: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

// Index chống trùng lặp
productSchema.index({ name: 1, brand: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Product', productSchema);
```

**PostgreSQL (Sequelize):**
```javascript
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Product = sequelize.define('Product', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(15, 2),  // 15 chữ số, 2 số thập phân
        allowNull: false
    },
    salePrice: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'sale_price'
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'category_id',
        references: {               // Foreign Key
            model: 'categories',    // Tên bảng
            key: 'id'
        }
    },
    brand: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    images: {
        type: DataTypes.JSON,       // Mảng lưu dưới dạng JSON
        defaultValue: []
    },
    specifications: {
        type: DataTypes.JSON,       // Object lưu dưới dạng JSON
        defaultValue: {}
    },
    stock: {
        type: DataTypes.INTEGER,
        defaultValue: 0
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
    // Index chống trùng lặp
    indexes: [{
        unique: true,
        fields: ['name', 'brand', 'category_id'],
        name: 'unique_product'
    }]
});

module.exports = Product;
```

---

### 🔗 Bước 4: Thiết Lập Quan Hệ

Tạo file `models/index.js` để định nghĩa associations:

```javascript
const { sequelize } = require('../config/db');
const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');

// ═══════════════════════════════════════════════════════════════
// THIẾT LẬP QUAN HỆ GIỮA CÁC MODELS
// ═══════════════════════════════════════════════════════════════

// Category có nhiều Product (1-N)
Category.hasMany(Product, {
    foreignKey: 'categoryId',
    as: 'products'
});

// Product thuộc về 1 Category (N-1)
Product.belongsTo(Category, {
    foreignKey: 'categoryId',
    as: 'category'
});

module.exports = { sequelize, Category, Product, User };
```

**Tại sao cần file riêng?** Tránh circular dependency (A import B, B import A).

---

### 🔧 Bước 5: Cập Nhật Services

#### So sánh CRUD Operations

| Thao tác | Mongoose | Sequelize |
|----------|----------|-----------|
| **Tạo mới** | `new Model(data).save()` | `Model.create(data)` |
| **Tạo nhiều** | `Model.insertMany(arr)` | `Model.bulkCreate(arr)` |
| **Tìm tất cả** | `Model.find(filter)` | `Model.findAll({ where })` |
| **Tìm theo ID** | `Model.findById(id)` | `Model.findByPk(id)` |
| **Tìm 1** | `Model.findOne({ email })` | `Model.findOne({ where: { email } })` |
| **Đếm** | `Model.countDocuments(filter)` | `Model.count({ where })` |
| **Cập nhật** | `Model.findByIdAndUpdate(id, data)` | `instance.update(data)` |
| **Xóa** | `Model.findByIdAndDelete(id)` | `instance.destroy()` |

#### categoryService.js

**MongoDB (Mongoose):**
```javascript
const Category = require('../models/Category');

const categoryService = {
    createCategory: async (data) => {
        const category = new Category(data);
        return await category.save();
    },

    getAllCategories: async (filter = {}) => {
        return await Category.find(filter).sort({ createdAt: -1 });
    },

    getCategoryById: async (id) => {
        return await Category.findById(id);
    },

    updateCategory: async (id, data) => {
        return await Category.findByIdAndUpdate(id, data, { 
            new: true, 
            runValidators: true 
        });
    },

    deleteCategory: async (id) => {
        return await Category.findByIdAndDelete(id);
    }
};

module.exports = categoryService;
```

**PostgreSQL (Sequelize):**
```javascript
const Category = require('../models/Category');

const categoryService = {
    createCategory: async (data) => {
        return await Category.create(data);
    },

    getAllCategories: async (filter = {}) => {
        const where = {};
        if (filter.isActive !== undefined) {
            where.isActive = filter.isActive;
        }
        return await Category.findAll({
            where,
            order: [['created_at', 'DESC']]
        });
    },

    getCategoryById: async (id) => {
        return await Category.findByPk(id);  // findByPk = find by Primary Key
    },

    updateCategory: async (id, data) => {
        const category = await Category.findByPk(id);
        if (!category) return null;
        
        await category.update(data);  // Cập nhật trực tiếp trên instance
        return category;
    },

    deleteCategory: async (id) => {
        const category = await Category.findByPk(id);
        if (!category) return null;
        
        await category.destroy();  // Xóa instance
        return category;
    }
};

module.exports = categoryService;
```

#### productService.js (với filter phức tạp)

**MongoDB (Mongoose):**
```javascript
// Filter với Mongoose
const filter = {};
if (brand) filter.brand = new RegExp(brand, 'i');  // Case-insensitive
if (minPrice) filter.price = { $gte: minPrice };
if (search) filter.$text = { $search: search };

const products = await Product.find(filter)
    .populate('category', 'name slug')  // Join lấy thông tin category
    .sort({ createdAt: -1 })
    .skip(0)
    .limit(10);
```

**PostgreSQL (Sequelize):**
```javascript
const { Op } = require('sequelize');  // Import operators

// Filter với Sequelize
const where = {};
if (brand) where.brand = { [Op.iLike]: `%${brand}%` };  // Case-insensitive LIKE
if (minPrice) where.price = { [Op.gte]: minPrice };
if (search) {
    where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
    ];
}

const products = await Product.findAll({
    where,
    include: [{                       // Join thay cho populate
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug']
    }],
    order: [['created_at', 'DESC']],
    offset: 0,
    limit: 10
});
```

#### So sánh Operators

| Mongoose | Sequelize | Ý nghĩa |
|----------|-----------|---------|
| `{ $eq: value }` | `{ [Op.eq]: value }` | = |
| `{ $ne: value }` | `{ [Op.ne]: value }` | != |
| `{ $gt: value }` | `{ [Op.gt]: value }` | > |
| `{ $gte: value }` | `{ [Op.gte]: value }` | >= |
| `{ $lt: value }` | `{ [Op.lt]: value }` | < |
| `{ $lte: value }` | `{ [Op.lte]: value }` | <= |
| `{ $in: [a,b] }` | `{ [Op.in]: [a,b] }` | IN |
| `{ $regex: /abc/i }` | `{ [Op.iLike]: '%abc%' }` | LIKE (case-insensitive) |
| `{ $or: [...] }` | `{ [Op.or]: [...] }` | OR |
| `{ $and: [...] }` | `{ [Op.and]: [...] }` | AND |

---

### ❌ Bước 6: Cập Nhật Error Handler

**MongoDB (Mongoose errors):**
```javascript
const errorHandler = (err, req, res, next) => {
    // Lỗi Validation
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({ success: false, errors: messages });
    }

    // Lỗi ID không đúng format ObjectId
    if (err.name === 'CastError') {
        return res.status(400).json({ success: false, message: 'ID không hợp lệ' });
    }

    // Lỗi trùng lặp (duplicate key)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({ 
            success: false, 
            message: `${field} đã tồn tại` 
        });
    }

    res.status(500).json({ success: false, message: 'Lỗi server' });
};
```

**PostgreSQL (Sequelize errors):**
```javascript
const errorHandler = (err, req, res, next) => {
    // Lỗi Validation
    if (err.name === 'SequelizeValidationError') {
        const messages = err.errors.map(e => e.message);
        return res.status(400).json({ success: false, errors: messages });
    }

    // Lỗi Unique Constraint (trùng lặp)
    if (err.name === 'SequelizeUniqueConstraintError') {
        const fields = err.errors.map(e => e.path);
        return res.status(400).json({ 
            success: false, 
            message: `${fields.join(', ')} đã tồn tại` 
        });
    }

    // Lỗi Foreign Key không tồn tại
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ 
            success: false, 
            message: 'Khóa ngoại không hợp lệ' 
        });
    }

    // Lỗi kết nối database
    if (err.name === 'SequelizeConnectionError') {
        return res.status(500).json({ 
            success: false, 
            message: 'Không thể kết nối database' 
        });
    }

    res.status(500).json({ success: false, message: 'Lỗi server' });
};
```

---

### 🌐 Bước 7: Cập Nhật Frontend

Thay đổi `_id` thành `id`:

**MongoDB (trước):**
```javascript
// Frontend dùng _id (ObjectId)
onclick="editProduct('${product._id}')"
const categoryId = product.category?._id;
```

**PostgreSQL (sau):**
```javascript
// Frontend dùng id (Integer)
onclick="editProduct('${product.id}')"
const categoryId = product.category?.id || product.categoryId;
```

---

### 🌱 Bước 8: Cập Nhật Seed Data

**MongoDB (Mongoose):**
```javascript
const mongoose = require('mongoose');
await mongoose.connect(process.env.MONGODB_URI);

// Xóa collections
await mongoose.connection.db.dropCollection('categories');

// Tạo từng document
for (const data of categoriesData) {
    const cat = new Category(data);
    await cat.save();
}

// Reference dùng ObjectId
product.category = category._id;
```

**PostgreSQL (Sequelize):**
```javascript
const { sequelize } = require('./config/db');
await sequelize.authenticate();

// Xóa và tạo lại bảng
await sequelize.sync({ force: true });

// Tạo hàng loạt với hooks
await Category.bulkCreate(categoriesData, { 
    individualHooks: true  // Để chạy beforeSave hook
});

// Foreign key dùng Integer
product.categoryId = category.id;
```

---

### 🚀 Bước 9: Chạy Ứng Dụng

```bash
# 1. Tạo database trong PostgreSQL (DBeaver/pgAdmin)
# Chạy SQL:
CREATE DATABASE techshop_db;

# 2. Cập nhật file .env với thông tin PostgreSQL

# 3. Chạy seed data
npm run seed

# 4. Chạy server
npm start
```

---

### 📊 Bảng Tổng Hợp Thay Đổi

| File | Thay đổi chính |
|------|----------------|
| `package.json` | Thay `mongoose` → `sequelize`, `pg`, `pg-hstore` |
| `.env` | `MONGODB_URI` → `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` |
| `config/db.js` | `mongoose.connect()` → `new Sequelize()` + `sequelize.sync()` |
| `models/*.js` | Schema Mongoose → Model Sequelize + DataTypes |
| `models/index.js` | **MỚI** - Định nghĩa associations |
| `services/*.js` | Mongoose methods → Sequelize methods |
| `middlewares/errorHandler.js` | Tên lỗi Mongoose → Tên lỗi Sequelize |
| `index.js` | Import `{ connectDB }` thay vì `connectDB` |
| `seed.js` | `mongoose.connect` → `sequelize.sync({ force: true })` |
| `public/js/app.js` | `_id` → `id`, `category._id` → `categoryId` |

---

## 📞 LIÊN HỆ

Nếu có thắc mắc, hãy hỏi trực tiếp! 🎉

---

*Cập nhật lần cuối: 22/01/2026*
