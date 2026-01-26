const userService = require('../services/userService');

/**
 * Controller Layer - Xử lý HTTP Request/Response
 * Nhận request → Gọi Service → Trả response
 */
const userController = {
    /**
     * POST /api/users - Tạo user mới
     */
    createUser: async (req, res, next) => {
        try {
            const user = await userService.createUser(req.body);
            res.status(201).json({
                success: true,
                message: 'Tạo user thành công',
                data: user
            });
        } catch (error) {
            next(error); // Chuyển lỗi đến Error Handler
        }
    },

    /**
     * GET /api/users - Lấy tất cả users
     */
    getAllUsers: async (req, res, next) => {
        try {
            const users = await userService.getAllUsers();
            res.status(200).json({
                success: true,
                count: users.length,
                data: users
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/users/:id - Lấy user theo ID
     */
    getUserById: async (req, res, next) => {
        try {
            const user = await userService.getUserById(req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy user'
                });
            }

            res.status(200).json({
                success: true,
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * PUT /api/users/:id - Cập nhật user
     */
    updateUser: async (req, res, next) => {
        try {
            const user = await userService.updateUser(req.params.id, req.body);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy user để cập nhật'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Cập nhật user thành công',
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * DELETE /api/users/:id - Xóa user
     */
    deleteUser: async (req, res, next) => {
        try {
            const user = await userService.deleteUser(req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy user để xóa'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Xóa user thành công',
                data: user
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = userController;
