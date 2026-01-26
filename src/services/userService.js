const User = require('../models/User');

/**
 * Service Layer - User CRUD operations với Sequelize
 */
const userService = {
    /**
     * CREATE - Tạo user mới
     * @param {Object} userData - Dữ liệu user
     * @returns {Object} User vừa tạo
     */
    createUser: async (userData) => {
        return await User.create(userData);
    },

    /**
     * READ ALL - Lấy tất cả users
     * @param {Object} filter - Điều kiện lọc (optional)
     * @returns {Array} Danh sách users
     */
    getAllUsers: async (filter = {}) => {
        const where = {};
        if (filter.isActive !== undefined) {
            where.isActive = filter.isActive;
        }
        return await User.findAll({
            where,
            order: [['created_at', 'DESC']]
        });
    },

    /**
     * READ ONE - Lấy user theo ID
     * @param {String} id - User ID
     * @returns {Object|null} User hoặc null
     */
    getUserById: async (id) => {
        return await User.findByPk(id);
    },

    /**
     * UPDATE - Cập nhật user theo ID
     * @param {String} id - User ID
     * @param {Object} updateData - Dữ liệu cập nhật
     * @returns {Object|null} User sau khi cập nhật
     */
    updateUser: async (id, updateData) => {
        const user = await User.findByPk(id);
        if (!user) return null;
        
        await user.update(updateData);
        return user;
    },

    /**
     * DELETE - Xóa user theo ID
     * @param {String} id - User ID
     * @returns {Object|null} User đã xóa
     */
    deleteUser: async (id) => {
        const user = await User.findByPk(id);
        if (!user) return null;
        
        await user.destroy();
        return user;
    },

    /**
     * SEARCH - Tìm user theo email
     * @param {String} email 
     * @returns {Object|null} User
     */
    getUserByEmail: async (email) => {
        return await User.findOne({ where: { email } });
    }
};

module.exports = userService;
