// Cấu hình TailwindCSS
tailwind.config = {
    theme: {
        extend: {
            colors: {
                'itc-blue': '#3b82f6'
            }
        }
    }
};

let ALL_PRODUCTS = [];
let cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
let activeTab = 'all';
let currentSearchTerm = ''; // Biến lưu từ khóa tìm kiếm

// --- 1. KẾT NỐI TÌM KIẾM TỪ HEADER ---
window.handleOutstandingSearch = function(keyword) {
    currentSearchTerm = keyword ? keyword.toLowerCase().trim() : '';
    filterProducts(); // Gọi lại hàm lọc
}

document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    lucide.createIcons();

    // Tab Filter
    document.querySelectorAll('.tab-link').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-link').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            activeTab = e.target.getAttribute('data-tab');
            filterProducts();
        });
    });

    // Các bộ lọc khác
    const priceFilter = document.getElementById('price-filter-container');
    if(priceFilter) priceFilter.addEventListener('change', filterProducts);
    
    const stockFilter = document.getElementById('stock-filter-container');
    if(stockFilter) stockFilter.addEventListener('change', filterProducts);
    
    const sortSelect = document.getElementById('sort-by');
    if(sortSelect) sortSelect.addEventListener('change', filterProducts);

    // Event Delegation cho nút Thêm vào giỏ
    const grid = document.getElementById('product-grid');
    if(grid) {
        grid.addEventListener('click', (e) => {
            const button = e.target.closest('.add-to-cart-btn');
            if (button) {
                const productId = button.dataset.productId;
                addToCart(productId);
            }
        });
    }
    
    // Cập nhật số giỏ hàng
    if (typeof window.updateCartBadge === 'function') window.updateCartBadge();
});

// --- HÀM TẢI DỮ LIỆU ---
async function fetchProducts() {
    try {
        const res = await fetch('https://cybercore-backend-cprt.onrender.com/api/products');
        const data = await res.json();
        ALL_PRODUCTS = data;
        filterProducts();
    } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
        document.getElementById('product-grid').innerHTML = '<p class="text-center py-12 text-red-500">Lỗi kết nối Server!</p>';
    }
}

// --- HÀM LỌC SẢN PHẨM (Đã cập nhật logic tìm kiếm) ---
function filterProducts() {
    let filteredProducts = [...ALL_PRODUCTS];

    // 1. Lọc theo TỪ KHÓA (Realtime)
    if (currentSearchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(currentSearchTerm)
        );
    }

    // 2. Filter Tabs
    switch (activeTab) {
        case 'new':
            filteredProducts = filteredProducts.filter(p => p.isNew);
            break;
        case 'bestseller':
            filteredProducts = filteredProducts.filter(p => p.isHot);
            break;
        case 'sale':
            filteredProducts = filteredProducts.filter(p => p.oldPrice && p.oldPrice > p.price);
            break;
        case 'freeship':
            filteredProducts = filteredProducts.filter(p => p.category === 'FreeShip' || p.hasFreeShip);
            break;
    }

    // 3. Filter Price
    const priceRangeInput = document.querySelector('input[name="price-range"]:checked');
    if (priceRangeInput) {
        const priceRange = priceRangeInput.value;
        if (priceRange !== 'all') {
            filteredProducts = filteredProducts.filter(p => {
                const price = p.price;
                if (priceRange === '100000+') return price > 100000;
                else {
                    const [min, max] = priceRange.split('-').map(Number);
                    return price >= min && price <= max;
                }
            });
        }
    }

    // 4. Filter Stock
    const isAvailableChecked = document.getElementById('stock-available')?.checked;
    const isUnavailableChecked = document.getElementById('stock-unavailable')?.checked;
    
    if (isAvailableChecked !== undefined) {
        if (isAvailableChecked && !isUnavailableChecked) {
            filteredProducts = filteredProducts.filter(p => p.inStock === true);
        } else if (!isAvailableChecked && isUnavailableChecked) {
            filteredProducts = filteredProducts.filter(p => p.inStock === false);
        } else if (!isAvailableChecked && !isUnavailableChecked) {
            filteredProducts = [];
        }
    }

    // 5. Sort
    const sortByInput = document.getElementById('sort-by');
    if (sortByInput) {
        const sortBy = sortByInput.value;
        filteredProducts.sort((a, b) => {
            switch (sortBy) {
                case 'price-asc': return a.price - b.price;
                case 'price-desc': return b.price - a.price;
                case 'name-asc': return a.name.localeCompare(b.name);
                case 'newest': default: return 0;
            }
        });
    }
    
    renderProducts(filteredProducts);
}

// --- HÀM GIỎ HÀNG ---
function updateCartInStorage() {
    localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
    if (typeof window.updateCartBadge === 'function') window.updateCartBadge();
}

function addToCart(productId) {
    const product = ALL_PRODUCTS.find(p => p._id === productId || p.id === productId);
    
    if (!product || !product.inStock) {
        showTemporaryMessage('Sản phẩm này hiện đang hết hàng.', 'bg-yellow-500');
        return;
    }

    const existingItem = cart.find(item => item.name === product.name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: product.name,
            price: product.price,
            image: product.imageUrl,
            quantity: 1,
            id: productId
        });
    }

    updateCartInStorage();
    showTemporaryMessage(`Đã thêm "${product.name}" vào giỏ hàng!`, 'bg-green-500');
}

function showTemporaryMessage(message, bgColorClass) {
    const existingMsg = document.getElementById('temp-message');
    if (existingMsg) existingMsg.remove();
    
    const msgDiv = document.createElement('div');
    msgDiv.id = 'temp-message';
    msgDiv.style.zIndex = "999999"; 
    msgDiv.className = `fixed top-24 right-4 p-4 rounded-lg shadow-xl text-white ${bgColorClass} transition-opacity duration-300 transform translate-y-0`;
    msgDiv.textContent = message;
    
    document.body.appendChild(msgDiv);
    
    setTimeout(() => {
        msgDiv.style.opacity = '0';
        msgDiv.style.transform = 'translateY(-20px)';
        setTimeout(() => msgDiv.remove(), 300);
    }, 2000);
}

function formatPrice(price) {
    return parseInt(price).toLocaleString('vi-VN') + 'đ';
}

function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    const countDisplay = document.getElementById('product-count');
    
    if (!grid) return;

    let html = '';
    if (products.length === 0) {
        html = '<div class="col-span-full text-center py-12 text-lg text-gray-500">Không tìm thấy sản phẩm nào phù hợp.</div>';
    } else {
        products.forEach(product => {
            const oldPriceHtml = product.oldPrice ? `<p class="line-through text-xs text-gray-400">${formatPrice(product.oldPrice)}</p>` : '';
            const hotBadge = product.isHot ? `<span class="absolute top-2 left-2 bg-yellow-400 text-[#1d2449] text-xs font-semibold px-2 py-1 rounded-full z-10">HOT</span>` : '';
            
            const buttonHtml = product.inStock ?
                `<button data-product-id="${product._id || product.id}" class="add-to-cart-btn btn-gradient mt-2 w-full text-white py-2 rounded-md font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center space-x-1 shadow-md">
                    <i data-lucide="plus-circle" class="w-4 h-4"></i>
                    <span>Thêm vào giỏ</span>
               </button>` :
                `<button disabled class="mt-2 w-full bg-gray-200 py-2 rounded-md font-semibold text-sm cursor-not-allowed text-gray-500">Hết hàng</button>`;

            html += `
            <div class="product-card group bg-white border border-gray-200 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-itc-blue/50 flex flex-col">
                <a href="/_CyberCorePage/Product_Single_Page/html/page.html?id=${product._id || product.id}" class="relative block w-full aspect-square bg-gray-100 overflow-hidden">
                    <img src="${product.imageUrl}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105">
                    ${hotBadge}
                </a>
                <div class="p-3 text-sm space-y-1 flex flex-col flex-grow">
                    <p class="h-10 overflow-hidden flex-grow text-[#1d2449] font-medium">${product.name}</p>
                    <div class="flex items-center space-x-2">
                        <p class="text-itc-blue font-bold">${formatPrice(product.price)}</p>
                        ${oldPriceHtml}
                    </div>
                    <p class="text-xs ${product.inStock ? 'text-green-500' : 'text-yellow-600'} font-medium mt-1">${product.inStock ? 'Còn hàng' : 'Hết hàng'}</p>
                    ${buttonHtml}
                </div>
            </div>`;
        });
    }
    grid.innerHTML = html;
    if(countDisplay) countDisplay.textContent = products.length;
    lucide.createIcons();
}