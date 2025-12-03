document.addEventListener("DOMContentLoaded", function() {
    // --- 1. Hiệu ứng Toggle Menu ---
    const nutBam = document.querySelector(".header-secondary-main-content-bottom-button");
    const noiDung = document.getElementById("navigation-secondary");

    if (nutBam && noiDung) {
        nutBam.addEventListener("click", function() {
            noiDung.classList.toggle("navigation-secondary-show");
            nutBam.classList.toggle("close");
        });
    }

    // --- 2. Xử lý Tìm kiếm Real-time & Đa năng ---
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");
    const searchBtn = document.querySelector(".header-secondary-main-content-bottom-search-text");

    function executeSearch() {
        const keyword = searchInput.value; // Lấy giá trị thô để xử lý real-time

        // ƯU TIÊN: Nếu trang hiện tại có hàm tìm kiếm riêng (được định nghĩa bên content.js)
        if (typeof window.handleOutstandingSearch === "function") {
            window.handleOutstandingSearch(keyword);
        } 
        // FALLBACK: Nếu không, mới chuyển hướng sang trang Brand
        else {
            if (keyword.trim()) {
                window.location.href = `/_CyberCorePage/Product_Brand_Page/html/page.html?search=${encodeURIComponent(keyword.trim())}`;
            }
        }
    }

    if (searchInput) {
        // Sự kiện gõ phím (Real-time)
        searchInput.addEventListener("input", function() {
            if (typeof window.handleOutstandingSearch === "function") {
                executeSearch();
            }
        });

        // Sự kiện Enter
        searchInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                executeSearch();
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", executeSearch);
    }

    // --- 3. Cập nhật Badge Giỏ hàng ---
    if (typeof window.updateCartBadge === 'function') {
        window.updateCartBadge();
    }
});

// --- HÀM GLOBAL: CẬP NHẬT SỐ LƯỢNG ---
window.updateCartBadge = function() {
    const cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    let cartCountElem = document.querySelector('.header-secondary-main-content-top-right-cart-number');
    const cartIcon = document.querySelector('.header-secondary-main-content-top-right-cart');

    if (!cartCountElem && cartIcon) {
        cartCountElem = document.createElement('span');
        cartCountElem.className = 'header-secondary-main-content-top-right-cart-number';
        cartCountElem.style.cssText = "position: absolute; top: -5px; right: -5px; background: red; color: white; border-radius: 50%; padding: 2px 6px; font-size: 10px; font-weight: bold; display: none;";
        cartIcon.style.position = "relative";
        cartIcon.appendChild(cartCountElem);
    }

    if (cartCountElem) {
        cartCountElem.textContent = totalItems;
        cartCountElem.style.display = totalItems > 0 ? "block" : "none";
    }
};