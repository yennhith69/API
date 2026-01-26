/**
 * Main Application Logic
 */

// ========== GLOBAL VARIABLES ==========
let categories = [];
let products = [];

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    loadCategories();
    loadProducts();
});

// ========== TAB SWITCHING ==========
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            tabBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active to clicked
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });
}

// ========== TOAST NOTIFICATION ==========
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ========== FORMAT CURRENCY ==========
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

// ========== CATEGORIES ==========

// Load all categories
async function loadCategories() {
    const tbody = document.getElementById('categoriesTable');
    tbody.innerHTML = '<tr><td colspan="6" class="loading">Đang tải...</td></tr>';

    try {
        const result = await api.getCategories();
        
        if (result.success) {
            categories = result.data;
            renderCategoriesTable();
            updateCategorySelects();
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Không thể tải dữ liệu</td></tr>';
        }
    } catch (error) {
        console.error('Error loading categories:', error);
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">❌ Lỗi kết nối API. Hãy chắc chắn server đang chạy!</td></tr>';
    }
}

// Render categories table
function renderCategoriesTable() {
    const tbody = document.getElementById('categoriesTable');
    
    if (categories.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <div class="icon">📦</div>
                    <p>Chưa có danh mục nào</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = categories.map((cat, index) => `
        <tr>
            <td>${index + 1}</td>
            <td><strong>${cat.name}</strong></td>
            <td><code>${cat.slug}</code></td>
            <td>${cat.description || '-'}</td>
            <td>
                <span class="${cat.isActive ? 'status-active' : 'status-inactive'}">
                    ${cat.isActive ? '✅ Hoạt động' : '❌ Tắt'}
                </span>
            </td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="editCategory('${cat.id}')">✏️ Sửa</button>
                <button class="btn btn-sm btn-danger" onclick="deleteCategory('${cat.id}')">🗑️ Xóa</button>
            </td>
        </tr>
    `).join('');
}

// Update category selects in forms and filters
function updateCategorySelects() {
    const selects = ['productCategory', 'filterCategory'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (!select) return;
        
        const firstOption = select.options[0].outerHTML;
        select.innerHTML = firstOption + categories.map(cat => 
            `<option value="${cat.id}">${cat.name}</option>`
        ).join('');
    });
}

// Open category modal for create
function openCategoryModal() {
    document.getElementById('categoryModalTitle').textContent = 'Thêm Danh Mục';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryActive').checked = true;
    document.getElementById('categoryModal').classList.add('active');
}

// Close category modal
function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
}

// Edit category
async function editCategory(id) {
    try {
        const result = await api.getCategoryById(id);
        
        if (result.success) {
            const cat = result.data;
            document.getElementById('categoryModalTitle').textContent = 'Sửa Danh Mục';
            document.getElementById('categoryId').value = cat.id;
            document.getElementById('categoryName').value = cat.name;
            document.getElementById('categoryDescription').value = cat.description || '';
            document.getElementById('categoryActive').checked = cat.isActive;
            document.getElementById('categoryModal').classList.add('active');
        }
    } catch (error) {
        showToast('Lỗi tải thông tin danh mục', 'error');
    }
}

// Save category (create or update)
async function saveCategory(event) {
    event.preventDefault();
    
    const id = document.getElementById('categoryId').value;
    const data = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value,
        isActive: document.getElementById('categoryActive').checked
    };

    try {
        let result;
        if (id) {
            result = await api.updateCategory(id, data);
        } else {
            result = await api.createCategory(data);
        }

        if (result.success) {
            showToast(id ? 'Cập nhật thành công!' : 'Tạo danh mục thành công!');
            closeCategoryModal();
            loadCategories();
        } else {
            showToast(result.message || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        showToast('Lỗi kết nối server', 'error');
    }
}

// Delete category
async function deleteCategory(id) {
    if (!confirm('Bạn có chắc muốn xóa danh mục này?')) return;

    try {
        const result = await api.deleteCategory(id);
        
        if (result.success) {
            showToast('Xóa danh mục thành công!');
            loadCategories();
        } else {
            showToast(result.message || 'Không thể xóa', 'error');
        }
    } catch (error) {
        showToast('Lỗi kết nối server', 'error');
    }
}

// ========== PRODUCTS ==========

// Load all products
async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '<div class="loading">Đang tải sản phẩm...</div>';

    try {
        const categoryFilter = document.getElementById('filterCategory').value;
        const params = {};
        
        if (categoryFilter) {
            params.category = categoryFilter;
        }

        const result = await api.getProducts(params);
        
        if (result.success) {
            products = result.products || result.data || [];
            renderProductsGrid();
        } else {
            grid.innerHTML = '<div class="empty-state">Không thể tải dữ liệu</div>';
        }
    } catch (error) {
        console.error('Error loading products:', error);
        grid.innerHTML = '<div class="empty-state">❌ Lỗi kết nối API</div>';
    }
}

// Search products
function searchProducts() {
    const searchTerm = document.getElementById('searchProduct').value.toLowerCase();
    
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.brand.toLowerCase().includes(searchTerm)
    );
    
    renderProductsGrid(filtered);
}

// Render products grid
function renderProductsGrid(data = products) {
    const grid = document.getElementById('productsGrid');
    
    if (data.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="icon">📱</div>
                <p>Chưa có sản phẩm nào</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = data.map(product => {
        const categoryName = product.category?.name || 'Chưa phân loại';
        const hasDiscount = product.salePrice && product.salePrice < product.price;
        
        return `
            <div class="product-card">
                <div class="product-image">
                    ${getProductEmoji(categoryName)}
                    ${product.isFeatured ? '<span class="badge-featured">⭐ Nổi bật</span>' : ''}
                </div>
                <div class="product-info">
                    <span class="product-category">${categoryName}</span>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-brand">${product.brand}</p>
                    <div class="product-price">
                        <span class="price-current">${formatCurrency(hasDiscount ? product.salePrice : product.price)}</span>
                        ${hasDiscount ? `<span class="price-original">${formatCurrency(product.price)}</span>` : ''}
                    </div>
                    <p class="product-stock ${product.stock < 10 ? 'low' : ''}">
                        📦 Tồn kho: ${product.stock} ${product.stock < 10 ? '(Sắp hết!)' : ''}
                    </p>
                    <div class="product-actions">
                        <button class="btn btn-sm btn-primary" onclick="editProduct('${product.id}')">✏️ Sửa</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product.id}')">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Get emoji based on category
function getProductEmoji(category) {
    const emojis = {
        'điện thoại': '📱',
        'phone': '📱',
        'máy tính': '💻',
        'laptop': '💻',
        'computer': '💻',
        'tablet': '📱',
        'phụ kiện': '🎧',
        'accessory': '🎧',
        'tai nghe': '🎧',
        'đồng hồ': '⌚',
        'watch': '⌚'
    };
    
    const lowerCategory = category.toLowerCase();
    for (const [key, emoji] of Object.entries(emojis)) {
        if (lowerCategory.includes(key)) return emoji;
    }
    return '📦';
}

// Open product modal for create
function openProductModal() {
    document.getElementById('productModalTitle').textContent = 'Thêm Sản Phẩm';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productActive').checked = true;
    document.getElementById('productModal').classList.add('active');
}

// Close product modal
function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

// Edit product
async function editProduct(id) {
    try {
        const result = await api.getProductById(id);
        
        if (result.success) {
            const p = result.data;
            document.getElementById('productModalTitle').textContent = 'Sửa Sản Phẩm';
            document.getElementById('productId').value = p.id;
            document.getElementById('productName').value = p.name;
            document.getElementById('productBrand').value = p.brand;
            document.getElementById('productCategory').value = p.category?.id || p.categoryId;
            document.getElementById('productPrice').value = p.price;
            document.getElementById('productSalePrice').value = p.salePrice || '';
            document.getElementById('productStock').value = p.stock;
            document.getElementById('productDescription').value = p.description || '';
            document.getElementById('productFeatured').checked = p.isFeatured;
            document.getElementById('productActive').checked = p.isActive;
            
            // Specifications
            if (p.specifications) {
                document.getElementById('specScreen').value = p.specifications.screen || '';
                document.getElementById('specProcessor').value = p.specifications.processor || '';
                document.getElementById('specRam').value = p.specifications.ram || '';
                document.getElementById('specStorage').value = p.specifications.storage || '';
            }
            
            document.getElementById('productModal').classList.add('active');
        }
    } catch (error) {
        showToast('Lỗi tải thông tin sản phẩm', 'error');
    }
}

// Save product (create or update)
async function saveProduct(event) {
    event.preventDefault();
    
    const id = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value,
        brand: document.getElementById('productBrand').value,
        category: document.getElementById('productCategory').value,
        price: Number(document.getElementById('productPrice').value),
        salePrice: document.getElementById('productSalePrice').value 
            ? Number(document.getElementById('productSalePrice').value) 
            : null,
        stock: Number(document.getElementById('productStock').value),
        description: document.getElementById('productDescription').value,
        isFeatured: document.getElementById('productFeatured').checked,
        isActive: document.getElementById('productActive').checked,
        specifications: {
            screen: document.getElementById('specScreen').value,
            processor: document.getElementById('specProcessor').value,
            ram: document.getElementById('specRam').value,
            storage: document.getElementById('specStorage').value
        }
    };

    try {
        let result;
        if (id) {
            result = await api.updateProduct(id, data);
        } else {
            result = await api.createProduct(data);
        }

        if (result.success) {
            showToast(id ? 'Cập nhật sản phẩm thành công!' : 'Tạo sản phẩm thành công!');
            closeProductModal();
            loadProducts();
        } else {
            showToast(result.message || result.errors?.join(', ') || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        showToast('Lỗi kết nối server', 'error');
    }
}

// Delete product
async function deleteProduct(id) {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;

    try {
        const result = await api.deleteProduct(id);
        
        if (result.success) {
            showToast('Xóa sản phẩm thành công!');
            loadProducts();
        } else {
            showToast(result.message || 'Không thể xóa', 'error');
        }
    } catch (error) {
        showToast('Lỗi kết nối server', 'error');
    }
}
