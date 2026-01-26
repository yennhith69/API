const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const validateProduct = require('../middlewares/validateProduct');

/**
 * Product Routes
 * Base: /api/products
 */

// GET /api/products - Lấy tất cả sản phẩm (có filter & pagination)
router.get('/', productController.getAllProducts);

// GET /api/products/featured - Lấy sản phẩm nổi bật
router.get('/featured', productController.getFeaturedProducts);

// GET /api/products/sale - Lấy sản phẩm đang giảm giá
router.get('/sale', productController.getProductsOnSale);

// GET /api/products/category/:categoryId - Lấy sản phẩm theo danh mục
router.get('/category/:categoryId', productController.getProductsByCategory);

// GET /api/products/slug/:slug - Lấy sản phẩm theo slug
router.get('/slug/:slug', productController.getProductBySlug);

// GET /api/products/:id - Lấy sản phẩm theo ID
router.get('/:id', productController.getProductById);

// POST /api/products - Tạo sản phẩm mới
router.post('/', validateProduct, productController.createProduct);

// PUT /api/products/:id - Cập nhật sản phẩm
router.put('/:id', validateProduct, productController.updateProduct);

// DELETE /api/products/:id - Xóa sản phẩm
router.delete('/:id', productController.deleteProduct);

module.exports = router;
