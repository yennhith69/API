/**
 * API Configuration & Functions
 * Kết nối với Backend API
 */

const API_BASE_URL = 'http://localhost:3000/api';

const api = {
    // ========== CATEGORIES ==========
    
    // Lấy tất cả danh mục
    getCategories: async () => {
        const response = await fetch(`${API_BASE_URL}/categories`);
        return await response.json();
    },

    // Lấy danh mục theo ID
    getCategoryById: async (id) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`);
        return await response.json();
    },

    // Tạo danh mục mới
    createCategory: async (data) => {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    },

    // Cập nhật danh mục
    updateCategory: async (id, data) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    },

    // Xóa danh mục
    deleteCategory: async (id) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    },

    // ========== PRODUCTS ==========

    // Lấy tất cả sản phẩm
    getProducts: async (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString 
            ? `${API_BASE_URL}/products?${queryString}` 
            : `${API_BASE_URL}/products`;
        const response = await fetch(url);
        return await response.json();
    },

    // Lấy sản phẩm theo ID
    getProductById: async (id) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`);
        return await response.json();
    },

    // Lấy sản phẩm theo danh mục
    getProductsByCategory: async (categoryId) => {
        const response = await fetch(`${API_BASE_URL}/products/category/${categoryId}`);
        return await response.json();
    },

    // Tạo sản phẩm mới
    createProduct: async (data) => {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    },

    // Cập nhật sản phẩm
    updateProduct: async (id, data) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    },

    // Xóa sản phẩm
    deleteProduct: async (id) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    }
};
