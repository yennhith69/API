const productService = require('../services/productService');

/**
 * Controller - Product HTTP handlers
 */
const productController = {
    // POST /api/products
    createProduct: async (req, res, next) => {
        try {
            const product = await productService.createProduct(req.body);
            res.status(201).json({
                success: true,
                message: 'Tạo sản phẩm thành công',
                data: product
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/products
    getAllProducts: async (req, res, next) => {
        try {
            const result = await productService.getAllProducts(req.query);
            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/products/:id
    getProductById: async (req, res, next) => {
        try {
            const product = await productService.getProductById(req.params.id);
            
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

    // GET /api/products/slug/:slug
    getProductBySlug: async (req, res, next) => {
        try {
            const product = await productService.getProductBySlug(req.params.slug);
            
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

    // PUT /api/products/:id
    updateProduct: async (req, res, next) => {
        try {
            const product = await productService.updateProduct(req.params.id, req.body);
            
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy sản phẩm để cập nhật'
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

    // DELETE /api/products/:id
    deleteProduct: async (req, res, next) => {
        try {
            const product = await productService.deleteProduct(req.params.id);
            
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy sản phẩm để xóa'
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
    },

    // GET /api/products/category/:categoryId
    getProductsByCategory: async (req, res, next) => {
        try {
            const result = await productService.getProductsByCategory(
                req.params.categoryId,
                req.query
            );
            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/products/featured
    getFeaturedProducts: async (req, res, next) => {
        try {
            const { limit } = req.query;
            const products = await productService.getFeaturedProducts(limit);
            res.status(200).json({
                success: true,
                count: products.length,
                data: products
            });
        } catch (error) {
            next(error);
        }
    },

    // GET /api/products/sale
    getProductsOnSale: async (req, res, next) => {
        try {
            const { limit } = req.query;
            const products = await productService.getProductsOnSale(limit);
            res.status(200).json({
                success: true,
                count: products.length,
                data: products
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = productController;
