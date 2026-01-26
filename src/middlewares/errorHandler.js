/**
 * Error Handler Middleware - Xử lý tất cả lỗi tập trung
 * Đặt CUỐI CÙNG trong chuỗi middleware
 */
const errorHandler = (err, req, res, next) => {
    console.error('❌ Error:', err);

    // Lỗi Sequelize Validation
    if (err.name === 'SequelizeValidationError') {
        const messages = err.errors.map(e => e.message);
        return res.status(400).json({
            success: false,
            message: 'Lỗi validation',
            errors: messages
        });
    }

    // Lỗi Sequelize Unique Constraint (trùng lặp dữ liệu)
    if (err.name === 'SequelizeUniqueConstraintError') {
        const fields = err.errors.map(e => e.path);
        
        // Kiểm tra nếu là trùng lặp sản phẩm (compound index)
        if (fields.includes('name') && fields.includes('brand') && fields.includes('category_id')) {
            return res.status(400).json({
                success: false,
                message: 'Sản phẩm đã tồn tại (trùng tên, thương hiệu và danh mục)',
                duplicateFields: fields
            });
        }
        
        // Trường hợp trùng lặp đơn lẻ
        const field = fields[0];
        return res.status(400).json({
            success: false,
            message: `${field} đã tồn tại trong hệ thống`
        });
    }

    // Lỗi Sequelize Foreign Key
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({
            success: false,
            message: 'Khóa ngoại không hợp lệ. Vui lòng kiểm tra category ID.'
        });
    }

    // Lỗi Database Connection
    if (err.name === 'SequelizeConnectionError') {
        return res.status(500).json({
            success: false,
            message: 'Không thể kết nối database'
        });
    }

    // Lỗi mặc định
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Lỗi server nội bộ'
    });
};

module.exports = errorHandler;
