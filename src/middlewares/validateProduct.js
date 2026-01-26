/**
 * Middleware Validation - Product
 */
const validateProduct = (req, res, next) => {
    const { name, price, category, brand, stock } = req.body;
    const errors = [];

    // Validate name
    if (!name || name.trim() === '') {
        errors.push('Tên sản phẩm là bắt buộc');
    } else if (name.length > 200) {
        errors.push('Tên sản phẩm không quá 200 ký tự');
    }

    // Validate price
    if (price === undefined || price === null) {
        errors.push('Giá sản phẩm là bắt buộc');
    } else if (isNaN(price) || Number(price) < 0) {
        errors.push('Giá sản phẩm phải là số dương');
    }

    // Validate category
    if (!category || category.trim() === '') {
        errors.push('Danh mục sản phẩm là bắt buộc');
    }

    // Validate brand
    if (!brand || brand.trim() === '') {
        errors.push('Thương hiệu là bắt buộc');
    }

    // Validate stock
    if (stock !== undefined && (isNaN(stock) || Number(stock) < 0)) {
        errors.push('Số lượng tồn kho phải là số không âm');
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

module.exports = validateProduct;
