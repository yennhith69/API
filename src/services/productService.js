const { Op } = require('sequelize');
const Product = require('../models/Product');
const Category = require('../models/Category');

/**
 * Service Layer - Product CRUD operations với Sequelize
 */
const productService = {
    // CHECK DUPLICATE - Kiểm tra sản phẩm trùng lặp
    checkDuplicateProduct: async (name, brand, categoryId, excludeId = null) => {
        const where = { name, brand, categoryId };
        if (excludeId) {
            where.id = { [Op.ne]: excludeId };
        }
        return await Product.findOne({ where });
    },

    // CREATE
    createProduct: async (productData) => {
        // Đổi tên category thành categoryId nếu cần
        if (productData.category && !productData.categoryId) {
            productData.categoryId = productData.category;
            delete productData.category;
        }
        
        // Kiểm tra trùng lặp trước khi tạo
        const existingProduct = await productService.checkDuplicateProduct(
            productData.name,
            productData.brand,
            productData.categoryId
        );
        
        if (existingProduct) {
            const error = new Error('Sản phẩm đã tồn tại với cùng tên, thương hiệu và danh mục');
            error.statusCode = 400;
            error.existingProduct = existingProduct;
            throw error;
        }
        
        return await Product.create(productData);
    },

    // READ ALL với filter và pagination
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
            sortBy = 'created_at',
            sortOrder = 'desc',
            search
        } = options;

        // Build filter query
        const where = {};
        
        if (isActive !== undefined) where.isActive = isActive;
        if (category) where.categoryId = category;
        if (brand) where.brand = { [Op.iLike]: `%${brand}%` };
        if (isFeatured !== undefined) where.isFeatured = isFeatured;
        
        // Price range
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) where.price[Op.gte] = Number(minPrice);
            if (maxPrice) where.price[Op.lte] = Number(maxPrice);
        }

        // Text search
        if (search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } },
                { brand: { [Op.iLike]: `%${search}%` } }
            ];
        }

        // Map sortBy field names
        let orderField = sortBy;
        if (sortBy === 'createdAt') orderField = 'created_at';

        const offset = (page - 1) * limit;
        
        const { rows: products, count: total } = await Product.findAndCountAll({
            where,
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }],
            order: [[orderField, sortOrder.toUpperCase()]],
            offset,
            limit: Number(limit)
        });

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

    // READ ONE by ID
    getProductById: async (id) => {
        return await Product.findByPk(id, {
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }]
        });
    },

    // READ ONE by Slug
    getProductBySlug: async (slug) => {
        return await Product.findOne({
            where: { slug },
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }]
        });
    },

    // UPDATE
    updateProduct: async (id, updateData) => {
        // Đổi tên category thành categoryId nếu cần
        if (updateData.category && !updateData.categoryId) {
            updateData.categoryId = updateData.category;
            delete updateData.category;
        }
        
        const product = await Product.findByPk(id);
        if (!product) return null;
        
        // Kiểm tra trùng lặp khi cập nhật
        if (updateData.name || updateData.brand || updateData.categoryId) {
            const checkName = updateData.name || product.name;
            const checkBrand = updateData.brand || product.brand;
            const checkCategoryId = updateData.categoryId || product.categoryId;
            
            const existingProduct = await productService.checkDuplicateProduct(
                checkName,
                checkBrand,
                checkCategoryId,
                id
            );
            
            if (existingProduct) {
                const error = new Error('Sản phẩm khác đã tồn tại với cùng tên, thương hiệu và danh mục');
                error.statusCode = 400;
                error.existingProduct = existingProduct;
                throw error;
            }
        }
        
        await product.update(updateData);
        
        // Reload với association
        return await Product.findByPk(id, {
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }]
        });
    },

    // DELETE
    deleteProduct: async (id) => {
        const product = await Product.findByPk(id);
        if (!product) return null;
        
        await product.destroy();
        return product;
    },

    // GET Products by Category
    getProductsByCategory: async (categoryId, options = {}) => {
        return await productService.getAllProducts({
            ...options,
            category: categoryId
        });
    },

    // GET Featured Products
    getFeaturedProducts: async (limit = 10) => {
        return await Product.findAll({
            where: { isActive: true, isFeatured: true },
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }],
            order: [['created_at', 'DESC']],
            limit
        });
    },

    // UPDATE Stock sau khi bán
    updateStock: async (id, quantity) => {
        const product = await Product.findByPk(id);
        if (!product) return null;
        
        await product.update({
            stock: product.stock - quantity,
            sold: product.sold + quantity
        });
        return product;
    },

    // GET Products on Sale
    getProductsOnSale: async (limit = 10) => {
        return await Product.findAll({
            where: {
                isActive: true,
                salePrice: { [Op.ne]: null, [Op.gt]: 0 }
            },
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'name', 'slug']
            }],
            order: [['created_at', 'DESC']],
            limit
        });
    }
};

module.exports = productService;
