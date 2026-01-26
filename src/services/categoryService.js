const Category = require('../models/Category');

/**
 * Service Layer - Category CRUD operations với Sequelize
 */
const categoryService = {
    // CREATE
    createCategory: async (categoryData) => {
        return await Category.create(categoryData);
    },

    // READ ALL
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

    // READ ONE by ID
    getCategoryById: async (id) => {
        return await Category.findByPk(id);
    },

    // READ ONE by Slug
    getCategoryBySlug: async (slug) => {
        return await Category.findOne({ where: { slug } });
    },

    // UPDATE
    updateCategory: async (id, updateData) => {
        const category = await Category.findByPk(id);
        if (!category) return null;
        
        await category.update(updateData);
        return category;
    },

    // DELETE
    deleteCategory: async (id) => {
        const category = await Category.findByPk(id);
        if (!category) return null;
        
        await category.destroy();
        return category;
    },

    // GET Active Categories only
    getActiveCategories: async () => {
        return await Category.findAll({
            where: { isActive: true },
            order: [['name', 'ASC']]
        });
    }
};

module.exports = categoryService;
