const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import database connection và models
const { sequelize } = require('./config/db');
const { Category, Product } = require('./models');

// Dữ liệu mẫu - Categories
const categoriesData = [
    {
        name: 'Điện thoại',
        slug: 'dien-thoai',
        description: 'Smartphone các loại từ các thương hiệu nổi tiếng',
        isActive: true
    },
    {
        name: 'Laptop',
        slug: 'laptop',
        description: 'Máy tính xách tay cho công việc và gaming',
        isActive: true
    },
    {
        name: 'Tablet',
        slug: 'tablet',
        description: 'Máy tính bảng đa năng',
        isActive: true
    },
    {
        name: 'Phụ kiện',
        slug: 'phu-kien',
        description: 'Tai nghe, sạc, ốp lưng, cáp...',
        isActive: true
    },
    {
        name: 'Đồng hồ thông minh',
        slug: 'dong-ho-thong-minh',
        description: 'Smartwatch và fitness tracker',
        isActive: true
    }
];

// Dữ liệu mẫu - Products
const productsData = [
    // Điện thoại
    {
        name: 'iPhone 15 Pro Max',
        price: 34990000,
        salePrice: 32990000,
        brand: 'Apple',
        stock: 50,
        description: 'iPhone 15 Pro Max với chip A17 Pro mạnh mẽ',
        specifications: {
            screen: '6.7 inch Super Retina XDR',
            processor: 'A17 Pro',
            ram: '8GB',
            storage: '256GB',
            camera: '48MP + 12MP + 12MP',
            battery: '4422 mAh'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Điện thoại'
    },
    {
        name: 'Samsung Galaxy S24 Ultra',
        price: 33990000,
        salePrice: 31990000,
        brand: 'Samsung',
        stock: 45,
        description: 'Galaxy S24 Ultra với S Pen và AI thông minh',
        specifications: {
            screen: '6.8 inch Dynamic AMOLED 2X',
            processor: 'Snapdragon 8 Gen 3',
            ram: '12GB',
            storage: '256GB',
            camera: '200MP + 12MP + 50MP + 10MP',
            battery: '5000 mAh'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Điện thoại'
    },
    {
        name: 'iPhone 15',
        price: 24990000,
        salePrice: 22990000,
        brand: 'Apple',
        stock: 80,
        description: 'iPhone 15 với Dynamic Island và camera 48MP',
        specifications: {
            screen: '6.1 inch Super Retina XDR',
            processor: 'A16 Bionic',
            ram: '6GB',
            storage: '128GB',
            camera: '48MP + 12MP',
            battery: '3349 mAh'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Điện thoại'
    },
    {
        name: 'Xiaomi 14 Ultra',
        price: 23990000,
        salePrice: null,
        brand: 'Xiaomi',
        stock: 30,
        description: 'Xiaomi 14 Ultra với camera Leica chuyên nghiệp',
        specifications: {
            screen: '6.73 inch LTPO AMOLED',
            processor: 'Snapdragon 8 Gen 3',
            ram: '16GB',
            storage: '512GB',
            camera: '50MP Leica',
            battery: '5000 mAh'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Điện thoại'
    },
    {
        name: 'OPPO Find X7 Ultra',
        price: 22990000,
        salePrice: 20990000,
        brand: 'OPPO',
        stock: 25,
        description: 'OPPO Find X7 Ultra với camera Hasselblad',
        specifications: {
            screen: '6.82 inch LTPO AMOLED',
            processor: 'Snapdragon 8 Gen 3',
            ram: '16GB',
            storage: '512GB',
            camera: '50MP Hasselblad',
            battery: '5000 mAh'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Điện thoại'
    },

    // Laptop
    {
        name: 'MacBook Pro 14 M3 Pro',
        price: 49990000,
        salePrice: 47990000,
        brand: 'Apple',
        stock: 20,
        description: 'MacBook Pro 14 inch với chip M3 Pro siêu mạnh',
        specifications: {
            screen: '14.2 inch Liquid Retina XDR',
            processor: 'Apple M3 Pro',
            ram: '18GB',
            storage: '512GB SSD',
            gpu: 'GPU 14-core',
            battery: '17 giờ'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Laptop'
    },
    {
        name: 'Dell XPS 15',
        price: 45990000,
        salePrice: null,
        brand: 'Dell',
        stock: 15,
        description: 'Dell XPS 15 với màn hình OLED tuyệt đẹp',
        specifications: {
            screen: '15.6 inch OLED 3.5K',
            processor: 'Intel Core i7-13700H',
            ram: '32GB',
            storage: '1TB SSD',
            gpu: 'NVIDIA RTX 4060',
            battery: '13 giờ'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Laptop'
    },
    {
        name: 'ASUS ROG Strix G16',
        price: 35990000,
        salePrice: 33990000,
        brand: 'ASUS',
        stock: 25,
        description: 'Laptop gaming ASUS ROG với hiệu năng khủng',
        specifications: {
            screen: '16 inch QHD+ 240Hz',
            processor: 'Intel Core i9-13980HX',
            ram: '16GB',
            storage: '1TB SSD',
            gpu: 'NVIDIA RTX 4070',
            battery: '90Wh'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Laptop'
    },
    {
        name: 'Lenovo ThinkPad X1 Carbon',
        price: 42990000,
        salePrice: null,
        brand: 'Lenovo',
        stock: 18,
        description: 'ThinkPad X1 Carbon - Laptop doanh nhân cao cấp',
        specifications: {
            screen: '14 inch 2.8K OLED',
            processor: 'Intel Core i7-1365U',
            ram: '32GB',
            storage: '1TB SSD',
            gpu: 'Intel Iris Xe',
            weight: '1.12 kg'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Laptop'
    },

    // Tablet
    {
        name: 'iPad Pro M4 11 inch',
        price: 28990000,
        salePrice: null,
        brand: 'Apple',
        stock: 35,
        description: 'iPad Pro M4 với màn hình OLED siêu mỏng',
        specifications: {
            screen: '11 inch Ultra Retina XDR OLED',
            processor: 'Apple M4',
            ram: '8GB',
            storage: '256GB',
            camera: '12MP',
            battery: '10 giờ'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Tablet'
    },
    {
        name: 'Samsung Galaxy Tab S9 Ultra',
        price: 27990000,
        salePrice: 25990000,
        brand: 'Samsung',
        stock: 20,
        description: 'Galaxy Tab S9 Ultra màn hình khổng lồ 14.6 inch',
        specifications: {
            screen: '14.6 inch Dynamic AMOLED 2X',
            processor: 'Snapdragon 8 Gen 2',
            ram: '12GB',
            storage: '256GB',
            camera: '13MP + 8MP',
            battery: '11200 mAh'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Tablet'
    },

    // Phụ kiện
    {
        name: 'AirPods Pro 2',
        price: 6990000,
        salePrice: 5990000,
        brand: 'Apple',
        stock: 100,
        description: 'AirPods Pro 2 với chip H2 và chống ồn chủ động',
        specifications: {
            processor: 'Apple H2',
            battery: '6 giờ (30 giờ với case)',
            weight: '5.3g mỗi bên'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Phụ kiện'
    },
    {
        name: 'Samsung Galaxy Buds2 Pro',
        price: 4990000,
        salePrice: 3990000,
        brand: 'Samsung',
        stock: 80,
        description: 'Galaxy Buds2 Pro âm thanh Hi-Fi 24bit',
        specifications: {
            processor: 'Samsung Custom',
            battery: '5 giờ (18 giờ với case)',
            weight: '5.5g mỗi bên'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Phụ kiện'
    },
    {
        name: 'Sạc Apple MagSafe 15W',
        price: 1290000,
        salePrice: null,
        brand: 'Apple',
        stock: 150,
        description: 'Sạc không dây MagSafe chính hãng Apple',
        specifications: {
            power: '15W',
            compatibility: 'iPhone 12 trở lên'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Phụ kiện'
    },

    // Đồng hồ thông minh
    {
        name: 'Apple Watch Series 9',
        price: 11990000,
        salePrice: 10990000,
        brand: 'Apple',
        stock: 40,
        description: 'Apple Watch Series 9 với chip S9 mạnh mẽ',
        specifications: {
            screen: '45mm OLED Always-On',
            processor: 'Apple S9',
            storage: '64GB',
            battery: '18 giờ',
            os: 'watchOS 10'
        },
        isFeatured: true,
        isActive: true,
        categoryName: 'Đồng hồ thông minh'
    },
    {
        name: 'Samsung Galaxy Watch 6 Classic',
        price: 9990000,
        salePrice: 8990000,
        brand: 'Samsung',
        stock: 35,
        description: 'Galaxy Watch 6 Classic với vòng xoay bezel',
        specifications: {
            screen: '47mm Super AMOLED',
            processor: 'Exynos W930',
            storage: '16GB',
            battery: '40 giờ',
            os: 'Wear OS 4'
        },
        isFeatured: false,
        isActive: true,
        categoryName: 'Đồng hồ thông minh'
    }
];

// Hàm seed dữ liệu
const seedDatabase = async () => {
    try {
        // Kết nối PostgreSQL
        await sequelize.authenticate();
        console.log('✅ Đã kết nối PostgreSQL');

        // Sync và xóa dữ liệu cũ (force: true sẽ DROP và tạo lại bảng)
        await sequelize.sync({ force: true });
        console.log('🗑️  Đã xóa và tạo lại bảng');

        // Tạo Categories
        const createdCategories = await Category.bulkCreate(categoriesData, {
            individualHooks: true // Để trigger beforeSave hook tạo slug
        });
        console.log(`📦 Đã tạo ${createdCategories.length} danh mục`);

        // Map category name -> id
        const categoryMap = {};
        createdCategories.forEach(cat => {
            categoryMap[cat.name] = cat.id;
        });

        // Tạo Products
        const createdProducts = [];
        for (const prodData of productsData) {
            const productData = {
                ...prodData,
                categoryId: categoryMap[prodData.categoryName]
            };
            delete productData.categoryName;
            
            const prod = await Product.create(productData);
            createdProducts.push(prod);
        }
        console.log(`📱 Đã tạo ${createdProducts.length} sản phẩm`);

        console.log('\n🎉 SEED DATABASE THÀNH CÔNG!\n');
        console.log('='.repeat(50));
        console.log('📊 THỐNG KÊ:');
        console.log(`   - Danh mục: ${createdCategories.length}`);
        console.log(`   - Sản phẩm: ${createdProducts.length}`);
        console.log('='.repeat(50));
        console.log('\n👉 Mở http://localhost:3000 để xem dữ liệu\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi seed database:', error);
        process.exit(1);
    }
};

// Chạy seed
seedDatabase();
