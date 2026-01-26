const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const validateUser = require('../middlewares/validateUser');

/**
 * Routes Layer - Định tuyến URL đến Controller
 * 
 * RESTful API Routes:
 * POST   /api/users     → Tạo user mới
 * GET    /api/users     → Lấy tất cả users
 * GET    /api/users/:id → Lấy user theo ID
 * PUT    /api/users/:id → Cập nhật user
 * DELETE /api/users/:id → Xóa user
 */

// CREATE - Tạo user mới (có validation middleware)
router.post('/', validateUser, userController.createUser);

// READ - Lấy tất cả users
router.get('/', userController.getAllUsers);

// READ - Lấy user theo ID
router.get('/:id', userController.getUserById);

// UPDATE - Cập nhật user (có validation middleware)
router.put('/:id', validateUser, userController.updateUser);

// DELETE - Xóa user
router.delete('/:id', userController.deleteUser);

module.exports = router;
