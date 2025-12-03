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

        // ƯU TIÊN 1: Nếu đang ở Group Page (có hàm xử lý tại chỗ)
        if (typeof window.handleGroupPageSearch === "function") {
            // Gọi hàm tìm kiếm NGAY LẬP TỨC với từ khóa (kể cả rỗng để reset)
            window.handleGroupPageSearch(keyword);
        } 
        // ƯU TIÊN 2: Nếu ở các trang khác (cần chuyển hướng)
        else {
            // Logic này để trống vì Enter/Click sẽ xử lý chuyển hướng bên dưới
        }
    }

    if (searchInput) {
        // SỰ KIỆN QUAN TRỌNG: 'input' kích hoạt ngay khi gõ hoặc xóa
        searchInput.addEventListener("input", function() {
            // Chỉ gọi real-time nếu đang ở trang Group Page
            if (typeof window.handleGroupPageSearch === "function") {
                executeSearch();
            }
        });

        // Giữ lại sự kiện Enter cho các trang khác cần redirect
        searchInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                const keyword = searchInput.value.trim();
                // Nếu KHÔNG phải trang Group Page và có từ khóa thì mới redirect
                if (typeof window.handleGroupPageSearch !== "function" && keyword) {
                     window.location.href = `/_CyberCorePage/Product_Brand_Page/html/page.html?search=${encodeURIComponent(keyword)}`;
                }
            }
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", function() {
            const keyword = searchInput.value.trim();
            // Nếu đang ở Group Page thì tìm tại chỗ
             if (typeof window.handleGroupPageSearch === "function") {
                executeSearch();
            } 
            // Nếu ở trang khác thì chuyển hướng
            else if (keyword) {
                window.location.href = `/_CyberCorePage/Product_Brand_Page/html/page.html?search=${encodeURIComponent(keyword)}`;
            }
        });
    }

    // --- 3. Cập nhật Badge Giỏ hàng (Chạy ngay khi tải trang) ---
    if (typeof window.updateCartBadge === 'function') {
        window.updateCartBadge();
    }
});

// --- HÀM TOÀN CỤC: Cập nhật số lượng badge giỏ hàng ---
// Gán vào window để file content.js có thể gọi được
window.updateCartBadge = function() {
    const cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Tìm phần tử hiển thị số lượng
    let cartCountElem = document.querySelector('.header-secondary-main-content-top-right-cart-number'); 
    const cartIcon = document.querySelector('.header-secondary-main-content-top-right-cart');

    // [TỰ ĐỘNG SỬA LỖI] Nếu có icon giỏ hàng nhưng chưa có thẻ số (span), tự tạo ra
    if (!cartCountElem && cartIcon) {
        cartCountElem = document.createElement('span');
        cartCountElem.className = 'header-secondary-main-content-top-right-cart-number';
        // Thêm CSS trực tiếp để đảm bảo hiển thị đẹp
        cartCountElem.style.cssText = "position: absolute; top: -5px; right: -5px; background: red; color: white; border-radius: 50%; padding: 2px 6px; font-size: 10px; font-weight: bold; display: none;";
        cartIcon.style.position = "relative"; 
        cartIcon.appendChild(cartCountElem);
    }

    if (cartCountElem) {
        cartCountElem.textContent = totalItems;
        if (totalItems > 0) {
            cartCountElem.classList.add('numbershow');
            cartCountElem.style.display = "block"; // Bắt buộc hiện
        } else {
            cartCountElem.classList.remove('numbershow');
            cartCountElem.style.display = "none"; // Ẩn nếu = 0
        }
    }
};