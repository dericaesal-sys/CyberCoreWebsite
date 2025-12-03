// Cấu hình TailwindCSS
tailwind.config = {
    theme: {
        extend: {
            colors: {
                'itc-blue': '#3b82f6',
            }
        }
    }
}

// Khởi tạo icon Lucide
lucide.createIcons();

// 1. Khai báo biến rỗng (để chờ dữ liệu từ kho đổ về)
let ALL_PRODUCTS = []; 

// 2. Hàm vào kho lấy hàng (Gọi API từ Server)
async function fetchAllProducts() {
    try {
        // Gọi đến Server Backend
        const response = await fetch('https://cybercore-backend-cprt.onrender.com/api/products');
        const data = await response.json();
        
        // Đổ dữ liệu từ kho vào biến
        ALL_PRODUCTS = data; 
        console.log("Đã lấy được sản phẩm từ Database:", ALL_PRODUCTS);

        // Sau khi có dữ liệu mới bắt đầu hiển thị lên màn hình
        filterProducts(); 
    } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
        document.getElementById('product-grid').innerHTML = '<p class="text-center text-red-500 py-12">Lỗi kết nối Server!</p>';
    }
}

// 3. Sửa lại lúc trang web vừa tải xong
document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    
    // Thay vì hiển thị ngay, ta phải đi lấy dữ liệu trước
    fetchAllProducts(); 
    
    // Cập nhật giỏ hàng (nếu có hàm này)
    if (typeof updateCartIcon === 'function') updateCartIcon();
});

const GROUPED_CATEGORIES = [
    { key: 'LINH_KIEN_CHU_DONG', name: 'Linh kiện chủ động', icon: 'zap', subGroups: [
        { key: 'DongCo', name: 'Động cơ & Servo', icon: 'fan', subCategories: {} },
    ] },
    { key: 'LINH_KIEN_THU_DONG', name: 'Linh kiện thụ động', icon: 'tally-3', subGroups: [
        { key: 'LinhKien', name: 'Linh kiện cơ bản', icon: 'tally-3', subCategories: { 'DienTro': 'Điện trở', 'TuDien': 'Tụ điện', 'NutNhan': 'Nút nhấn' } },
    ] },
    { key: 'CONG_KET_NOI', name: 'Cổng kết nối', icon: 'plug', subGroups: [
        { key: 'DayCap', name: 'Dây cáp & kết nối', icon: 'plug', subCategories: {} },
    ] },
    { key: 'MACH_DIEN_MODULE', name: 'Mạch điện - Module', icon: 'cpu', subGroups: [
        { key: 'Arduino', name: 'Board mạch Arduino', icon: 'microchip', subCategories: {} },
        { key: 'Module', name: 'Module Mạch', icon: 'box', subCategories: {} },
        { key: 'CamBien', name: 'Cảm biến & Sensor', icon: 'zap', subCategories: {} },
    ] }
];

let cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
let currentSearchTerm = ''; 

// --- 1. HÀM XỬ LÝ TÌM KIẾM ĐƯỢC GỌI TỪ HEADER ---
window.handleGroupPageSearch = function(keyword) {
    // Cập nhật từ khóa (lowercase để so sánh)
    currentSearchTerm = keyword ? keyword.toLowerCase().trim() : '';
    
    // Gọi lại hàm lọc sản phẩm
    filterProducts();
}

function updateCartInStorage() {
    localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
    // Kiểm tra nếu hàm updateCartBadge tồn tại (từ file header_navigation_secondary.js) thì gọi
    if (typeof updateCartBadge === 'function') {
        updateCartBadge(); 
    }
}

function addToCart(productId) {
    const product = ALL_PRODUCTS.find(p => p.id === productId);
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
            quantity: 1
        });
    }

    updateCartInStorage();
    showTemporaryMessage(`Đã thêm "${product.name}" vào giỏ hàng!`, 'bg-green-500');
}

// --- SỬA LỖI HIỂN THỊ THÔNG BÁO ---
function showTemporaryMessage(message, bgColorClass) {
    const existingMsg = document.getElementById('temp-message');
    if (existingMsg) existingMsg.remove();
    
    const msgDiv = document.createElement('div');
    msgDiv.id = 'temp-message';
    // QUAN TRỌNG: Thêm z-index cực lớn (99999) để đè lên Header (header thường là 100)
    msgDiv.style.zIndex = "99999"; 
    msgDiv.className = `fixed top-24 right-4 p-4 rounded-lg shadow-xl text-white ${bgColorClass} transition-opacity duration-300 transform translate-y-0`;
    msgDiv.textContent = message;
    
    document.body.appendChild(msgDiv);
    
    // Tự động ẩn sau 2 giây
    setTimeout(() => {
        msgDiv.style.opacity = '0';
        msgDiv.style.transform = 'translateY(-20px)';
        setTimeout(() => msgDiv.remove(), 300);
    }, 2000);
}

function formatPrice(price) {
    return price.toLocaleString('vi-VN') + 'đ';
}

// --- Product & Filter Logic ---
document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    filterProducts(); // Render lần đầu (hiển thị tất cả vì currentSearchTerm = '')
    
    // Cập nhật số lượng trên header khi tải trang
    if (typeof updateCartBadge === 'function') {
        updateCartBadge(); 
    }
});

// Toggle sub-filter visibility
function toggleSubFilter(key) {
    const subList = document.getElementById(`sub-list-${key}`);
    const icon = document.getElementById(`toggle-icon-${key}`);

    if (subList) {
        subList.classList.toggle('hidden');
    }
    if (icon) {
        icon.classList.toggle('rotate-90');
    }
}

function renderCategories() {
    const categoryList = document.getElementById('category-list');
    let html = '';
    html += `
    <li class="pb-2 border-b border-gray-200">
        <label class="sidebar-link flex items-center space-x-2 text-[#1d2449] cursor-pointer hover:text-itc-blue">
            <input type="checkbox" data-filter-level="0" data-key="all" onchange="handleFilterChange(event)" checked class="hidden">
            <i data-lucide="layout-grid" class="w-4 h-4 text-itc-blue"></i>
            <span class="font-semibold">Tất cả sản phẩm</span>
        </label>
    </li>
    `;
    GROUPED_CATEGORIES.forEach(groupL1 => {
        const hasSubGroups = groupL1.subGroups.length > 0;
        html += `
        <li class="py-2">
            <div class="flex items-center justify-between font-bold text-itc-blue cursor-pointer group hover:text-blue-700" onclick="toggleSubFilter('${groupL1.key}')">
                <div class="flex items-center space-x-2">
                    <i data-lucide="${groupL1.icon}" class="w-4 h-4"></i>
                    <span class="group-hover:text-blue-700">${groupL1.name}</span>
                </div>
                ${hasSubGroups ? `<button class="p-1 text-gray-600"><i id="toggle-icon-${groupL1.key}" data-lucide="chevron-right" class="toggle-icon w-4 h-4"></i></button>` : ''}
            </div>
        `;

        if (hasSubGroups) {
            html += `<ul id="sub-list-${groupL1.key}" class="pl-3 pt-2 space-y-2 hidden border-l border-gray-300 ml-2 mt-1">`;
            groupL1.subGroups.forEach(subGroupL2 => {
                const hasSubSub = Object.keys(subGroupL2.subCategories).length > 0;
                html += `
                <li>
                    <div class="flex items-center justify-between text-gray-600 hover:text-[#1d2449] cursor-pointer group-l2">
                        <label class="flex items-center space-x-2 w-full">
                            <input type="checkbox" data-filter-level="2" data-key="${subGroupL2.key}" onchange="handleFilterChange(event)" class="rounded text-itc-blue focus:ring-itc-blue/50">
                            <i data-lucide="${subGroupL2.icon || 'circle'}" class="w-4 h-4 text-gray-400"></i>
                            <span class="text-sm">${subGroupL2.name}</span>
                        </label>
                        ${hasSubSub ? `<button onclick="toggleSubFilter('${subGroupL2.key}')" class="p-1"><i id="toggle-icon-${subGroupL2.key}" data-lucide="chevron-right" class="toggle-icon w-3 h-3 text-gray-500"></i></button>` : ''}
                    </div>
                `;
                if (hasSubSub) {
                    html += `<ul id="sub-list-${subGroupL2.key}" class="pl-4 pt-1 space-y-1 hidden">`;
                    for (const subSubKeyL3 in subGroupL2.subCategories) {
                        html += `
                        <li>
                            <label class="flex items-center space-x-2 text-gray-500 hover:text-[#1d2449] cursor-pointer">
                                <input type="checkbox" data-filter-level="3" data-key="${subSubKeyL3}" onchange="handleFilterChange(event)" class="rounded text-itc-blue focus:ring-itc-blue/50">
                                <span class="text-xs">${subGroupL2.subCategories[subSubKeyL3]}</span>
                            </label>
                        </li>
                        `;
                    }
                    html += `</ul>`;
                }
                html += `</li>`;
            });
            html += `</ul>`;
        }
        html += `</li>`;
    });
    categoryList.innerHTML = html;
    lucide.createIcons();
}

function handleFilterChange(event) {
    const target = event.target;
    const level = target.dataset.filterLevel;
    const key = target.dataset.key;

    if (key === 'all' && level === '0') {
        if (target.checked) {
            document.querySelectorAll('input[data-filter-level="2"], input[data-filter-level="3"]').forEach(cb => {
                cb.checked = false;
            });
        }
    } else {
        document.querySelector('input[data-key="all"]').checked = false;
    }
    filterProducts();
}

function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    const countDisplay = document.getElementById('product-count');
    let html = '';
    
    if (products.length === 0) {
        html = '<div class="col-span-full text-center py-12 text-gray-500 text-lg">Không tìm thấy sản phẩm nào phù hợp.</div>';
    } else {
        products.forEach(product => {
            const oldPriceHtml = product.oldPrice ? `<p class="text-gray-500 line-through text-xs">${formatPrice(product.oldPrice)}</p>` : '';
            const hotBadge = product.isHot ? `<span class="absolute top-2 left-2 bg-yellow-400 text-[#1d2449] text-xs font-semibold px-2 py-1 rounded-full z-10">HOT</span>` : '';

            const buttonHtml = product.inStock
                ? `<button onclick="addToCart('${product.id}')" class="mt-2 w-full bg-gradient-to-r from-[#3fa4dc] to-[#1c489f] text-white py-2 rounded-md font-semibold text-sm hover:brightness-105 transition-all flex items-center justify-center space-x-1 shadow-md shadow-blue-500/40">
                    <i data-lucide="plus-circle" class="w-4 h-4"></i> <span>Thêm vào giỏ</span>
                   </button>`
                : `<button disabled class="mt-2 w-full bg-gray-200 text-gray-500 py-2 rounded-md font-semibold text-sm cursor-not-allowed">Hết hàng</button>`;
            
            html += `
            <div class="product-card group bg-white border border-gray-200 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-itc-blue/50 flex flex-col">
                <div class="relative w-full aspect-square bg-gray-100 overflow-hidden">
                    <img src="${product.imageUrl}" alt="${product.name}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105">
                    ${hotBadge}
                </div>
                <div class="p-3 text-sm space-y-1 flex flex-col flex-grow">
                     <p class="h-10 overflow-hidden text-[#1d2449] flex-grow">${product.name}</p>
                    <div class="flex items-center space-x-2">
                        <p class="text-itc-blue font-bold">${formatPrice(product.price)}</p>
                        ${oldPriceHtml}
                    </div>
                    <p class="text-xs ${product.inStock ? 'text-green-500' : 'text-yellow-600'} font-medium mt-1">
                        ${product.inStock ? 'Còn hàng' : 'Hết hàng'}
                    </p>
                    ${buttonHtml}
                </div>
            </div>
            `;
        });
    }
    grid.innerHTML = html;
    countDisplay.textContent = products.length;
    lucide.createIcons();
}

// --- HÀM LỌC SẢN PHẨM CHÍNH ---
function filterProducts() {
    let filteredProducts = [...ALL_PRODUCTS];

    // 1. Lọc theo TỪ KHÓA (Realtime)
    if (currentSearchTerm && currentSearchTerm !== "") {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(currentSearchTerm)
        );
        // Khi đang tìm kiếm, tạm thời bỏ qua checkbox "Tất cả" để hiển thị kết quả tìm kiếm
    } else {
        // Nếu không có từ khóa (đã xóa trắng), logic quay về lọc theo danh mục
        // Nếu "Tất cả" đang check thì hiển thị hết, ngược lại lọc theo checkbox
    }

    // 2. Lọc theo DANH MỤC (Logic cũ kết hợp)
    const allCheckbox = document.querySelector('input[data-key="all"]');
    const selectedL3Keys = Array.from(document.querySelectorAll('input[data-filter-level="3"]:checked')).map(cb => cb.dataset.key);
    const selectedL2Keys = Array.from(document.querySelectorAll('input[data-filter-level="2"]:checked')).map(cb => cb.dataset.key);
    
    // Chỉ áp dụng lọc danh mục nếu KHÔNG phải đang tìm kiếm (hoặc bạn muốn tìm kiếm TRONG danh mục thì bỏ else đi)
    // Ở đây tôi giữ logic: Tìm kiếm là ưu tiên cao nhất, nhưng vẫn tôn trọng danh mục nếu có chọn.
    
    let filterKeys = [];
    if (selectedL3Keys.length > 0) {
        filterKeys = selectedL3Keys;
        filteredProducts = filteredProducts.filter(p => filterKeys.includes(p.subCategory));
    } else if (selectedL2Keys.length > 0) {
        filterKeys = selectedL2Keys;
        filteredProducts = filteredProducts.filter(p => filterKeys.includes(p.category));
    } else if (!allCheckbox.checked && !currentSearchTerm) {
         // Nếu không chọn "Tất cả", không chọn danh mục con, VÀ không tìm kiếm => Rỗng
         filteredProducts = [];
    }

    // 3. Lọc Tình trạng & Giá (Giữ nguyên)
    const isAvailableChecked = document.getElementById('stock-available').checked;
    const isUnavailableChecked = document.getElementById('stock-unavailable').checked;
    if (isAvailableChecked && !isUnavailableChecked) {
        filteredProducts = filteredProducts.filter(p => p.inStock === true);
    } else if (!isAvailableChecked && isUnavailableChecked) {
        filteredProducts = filteredProducts.filter(p => p.inStock === false);
    } else if (!isAvailableChecked && !isUnavailableChecked) {
        filteredProducts = [];
    }

    const priceRange = document.querySelector('input[name="price-range"]:checked').value;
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

    // 4. Sắp xếp
    const sortBy = document.getElementById('sort-by').value;
    filteredProducts.sort((a, b) => {
        switch (sortBy) {
            case 'price-asc': return a.price - b.price;
            case 'price-desc': return b.price - a.price;
            case 'name-asc': return a.name.localeCompare(b.name);
            case 'newest': default: return 0;
        }
    });

    renderProducts(filteredProducts);
}