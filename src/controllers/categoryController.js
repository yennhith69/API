const categoryService = require('../services/categoryService');

/**
 * Controller - Category HTTP handlers
 */
const categoryController = {
    // POST /api/categories
    createCategory: async (req, res, next) => {
        try {
            const category = await categoryService.createCategory(req.body);
            res.status(201).json({
                success: true,
                message: 'Tạo danh mục thành công',
                data: category
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/categories
    getAllCategories: async (req, res, next) => {
        try {
            const { active } = req.query;
            let categories;
            
            if (active === 'true') {
                categories = await categoryService.getActiveCategories();
            } else {
                categories = await categoryService.getAllCategories();
            }

            res.status(200).json({
                success: true,
                count: categories.length,
                data: categories
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/categories/:id
    getCategoryById: async (req, res, next) => {
        try {
            const category = await categoryService.getCategoryById(req.params.id);
            
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy danh mục'
                });
            }

            res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/categories/slug/:slug
    getCategoryBySlug: async (req, res, next) => {
        try {
            const category = await categoryService.getCategoryBySlug(req.params.slug);
            
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy danh mục'
                });
            }

            res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    },

    // PUT /api/categories/:id
    updateCategory: async (req, res, next) => {
        try {
            const category = await categoryService.updateCategory(req.params.id, req.body);
            
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy danh mục để cập nhật'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Cập nhật danh mục thành công',
                data: category
            });
        } catch (error) {
            next(error);
        }
    },

    // DELETE /api/categories/:id
    deleteCategory: async (req, res, next) => {
        try {
            const category = await categoryService.deleteCategory(req.params.id);
            
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy danh mục để xóa'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Xóa danh mục thành công',
                data: category
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = categoryController;
