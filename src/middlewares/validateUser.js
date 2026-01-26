/**
 * Middleware Validation - Kiểm tra dữ liệu đầu vào trước khi xử lý
 * Chạy TRƯỚC Controller
 */
const validateUser = (req, res, next) => {
    const { name, email } = req.body;
    const errors = [];

    // Kiểm tra name
    if (!name || name.trim() === '') {
        errors.push('Tên là bắt buộc');
    }

    // Kiểm tra email
    if (!email || email.trim() === '') {
        errors.push('Email là bắt buộc');
    } else {
        // Regex kiểm tra định dạng email
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            errors.push('Email không đúng định dạng');
        }
    }

    // Nếu có lỗi, trả về response lỗi
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }

    // Không có lỗi → Tiếp tục đến Controller
    next();
};

module.exports = validateUser;
