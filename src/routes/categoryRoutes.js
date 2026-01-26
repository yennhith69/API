const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const validateCategory = require('../middlewares/validateCategory');

/**
 * Category Routes
 * Base: /api/categories
 */

// GET /api/categories - Lấy tất cả danh mục
router.get('/', categoryController.getAllCategories);

// GET /api/categories/slug/:slug - Lấy danh mục theo slug
router.get('/slug/:slug', categoryController.getCategoryBySlug);

// GET /api/categories/:id - Lấy danh mục theo ID
router.get('/:id', categoryController.getCategoryById);

// POST /api/categories - Tạo danh mục mới
router.post('/', validateCategory, categoryController.createCategory);

// PUT /api/categories/:id - Cập nhật danh mục
router.put('/:id', validateCategory, categoryController.updateCategory);

// DELETE /api/categories/:id - Xóa danh mục
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
