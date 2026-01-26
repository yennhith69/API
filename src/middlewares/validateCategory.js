/**
 * Middleware Validation - Category
 */
const validateCategory = (req, res, next) => {
    const { name } = req.body;
    const errors = [];

    if (!name || name.trim() === '') {
        errors.push('Tên danh mục là bắt buộc');
    } else if (name.length > 100) {
        errors.push('Tên danh mục không quá 100 ký tự');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }

    next();
};

module.exports = validateCategory;
