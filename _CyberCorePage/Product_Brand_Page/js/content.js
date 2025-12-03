// Biến toàn cục để chứa dữ liệu tải từ Server về
let allProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    // Các phần tử giao diện
    const brandList = document.getElementById('brand-list');
    const productCountElem = document.getElementById('product-count');
    const breadcrumbs = document.querySelector('.breadcrumbs');
    const productGrid = document.getElementById('product-grid');
    const stockFilterList = document.getElementById('stock-filter-list');
    const sortBySelect = document.getElementById('sort-by');
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");

    // Lấy tham số tìm kiếm từ URL (nếu có)
    const urlParams = new URLSearchParams(window.location.search);
    let currentSearchTerm = urlParams.get('search') || '';
    let currentBrand = 'Cadivi'; // Mặc định ban đầu

    if (currentSearchTerm) {
        if(searchInput) searchInput.value = currentSearchTerm;
        currentBrand = 'All'; 
    }

    // --- 1. GỌI API LẤY DỮ LIỆU TỪ SERVER ---
    async function fetchProducts() {
        try {
            // Gọi đến Backend của bạn đang chạy ở cổng 5000
            const response = await fetch('https://cybercore-backend-cprt.onrender.com/api/products');
            const data = await response.json();
            
            allProducts = data; // Lưu dữ liệu vào biến
            console.log("Đã tải được sản phẩm:", allProducts); // Kiểm tra trong Console

            // Sau khi có dữ liệu thì mới hiển thị
            applyFiltersAndRender();
        } catch (error) {
            console.error("Lỗi kết nối Server:", error);
            productGrid.innerHTML = '<p style="text-align:center; padding:20px; color:red;">Lỗi: Không thể kết nối đến Server Backend!</p>';
        }
    }

    // --- CÁC HÀM HỖ TRỢ HIỂN THỊ (Giữ nguyên logic cũ nhưng sửa nguồn dữ liệu) ---
    function formatCurrency(price) {
        if (typeof price !== 'number') return '0₫'; 
        return price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
    }

    function renderProductCard(product) {
        const formattedPrice = formatCurrency(product.price);
        const statusText = product.inStock ? 'Còn hàng' : 'Hết hàng';
        const statusColor = product.inStock ? '#285fb8' : '#d63031'; 

        return `
            <div class="product-card">
                <div class="card-image-placeholder">
                    <img src="${product.imageUrl || 'placeholder.jpg'}" alt="${product.name}" onerror="this.src='placeholder.jpg'">
                </div>
                <div class="card-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">${formattedPrice}</p>
                    <p class="product-status" style="color: ${statusColor};">${statusText}</p>
                </div>
                <button class="add-to-cart-btn" 
                        data-name="${product.name}" 
                        data-price="${product.price}" 
                        data-img="${product.imageUrl}"
                        ${!product.inStock ? 'disabled' : ''}>
                    <i class="fas fa-plus-circle"></i> ${product.inStock ? 'Thêm vào giỏ' : 'Hết hàng'}
                </button>
            </div>
        `;
    }

    function filterAndSortProducts(brand, stockFilters, sortBy, searchTerm) {
        let products = [];

        // --- LỌC THEO BRAND ---
        // Thay vì lấy từ productsData cứng, ta lọc từ mảng allProducts
        if (brand === 'All' || searchTerm) {
            products = allProducts; // Lấy hết nếu đang tìm kiếm hoặc chọn tất cả
        } else {
            // Lọc các sản phẩm có thuộc tính brand trùng khớp
            products = allProducts.filter(p => p.brand === brand);
        }

        // --- LỌC SEARCH ---
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            products = products.filter(p => p.name.toLowerCase().includes(lowerTerm));
        }

        // --- LỌC TỒN KHO ---
        if (stockFilters.length > 0 && stockFilters.length < 2) {
            products = products.filter(product => {
                const isAvailable = product.inStock;
                return (stockFilters.includes('in-stock') && isAvailable) ||
                       (stockFilters.includes('out-of-stock') && !isAvailable);
            });
        } else if (stockFilters.length === 0) {
            return [];
        }
        
        // --- SẮP XẾP ---
        products.sort((a, b) => {
            switch (sortBy) {
                case 'price-low': return a.price - b.price;
                case 'price-high': return b.price - a.price;
                case 'newest': default: return 0; 
            }
        });

        return products;
    }

    function renderProducts(brand, filteredProducts) {
        const productCount = filteredProducts.length;
        
        if (productCount === 0) {
            productGrid.innerHTML = '<p style="text-align: center; color: #777; grid-column: 1 / -1; padding: 50px;">Không tìm thấy sản phẩm nào phù hợp.</p>';
        } else {
            productGrid.innerHTML = filteredProducts.map(renderProductCard).join('');
        }

        productCountElem.textContent = `Đang hiển thị ${productCount} sản phẩm`;
        const brandLabel = (currentSearchTerm) ? `Tìm kiếm: "${currentSearchTerm}"` : brand;
        breadcrumbs.innerHTML = `<a href="#">ITC</a> / <a href="#">Sản phẩm</a> / <strong>${brandLabel}</strong>`;

        document.querySelectorAll('.brand-list .brand-link').forEach(el => {
            if (!currentSearchTerm && el.getAttribute('data-brand') === brand) {
                el.classList.add('brand-active');
            } else {
                el.classList.remove('brand-active');
            }
        });
    }

    function applyFiltersAndRender() {
        const stockCheckboxes = stockFilterList.querySelectorAll('input[type="checkbox"]:checked');
        const stockFilters = Array.from(stockCheckboxes).map(cb => cb.value);
        const sortBy = sortBySelect.value;
        const filteredProducts = filterAndSortProducts(currentBrand, stockFilters, sortBy, currentSearchTerm);
        renderProducts(currentBrand, filteredProducts);
    }

    function addToCart(name, price, image) {
        let cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name: name, price: parseFloat(price), image: image, quantity: 1 });
        }

        localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
        if(typeof updateCartBadge === 'function') updateCartBadge();
        alert(`Đã thêm "${name}" vào giỏ hàng!`);
    }

    // --- SỰ KIỆN ---
    brandList.addEventListener('click', (e) => {
        e.preventDefault();
        const target = e.target.closest('.brand-link');
        if (!target) return;
        
        currentSearchTerm = '';
        if(searchInput) searchInput.value = '';
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.history.pushState({}, '', url);

        currentBrand = target.getAttribute('data-brand');
        applyFiltersAndRender();
    });
    
    stockFilterList.addEventListener('change', applyFiltersAndRender);
    sortBySelect.addEventListener('change', applyFiltersAndRender);

    productGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (btn && !btn.disabled) {
            const name = btn.getAttribute('data-name');
            const price = btn.getAttribute('data-price');
            const img = btn.getAttribute('data-img');
            addToCart(name, price, img);
        }
    });

    // CHẠY HÀM FETCH ĐẦU TIÊN
    fetchProducts();
});