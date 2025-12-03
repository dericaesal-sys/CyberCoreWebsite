//---Hiệu ứng cho thanh Header Secondary & Chức năng chung---//
document.addEventListener("DOMContentLoaded", function() {
    // --- 1. HIỆU ỨNG SCROLL (GIỮ NGUYÊN) ---
    const headerSecondary = document.getElementById("header-secondary");
    const navigationSecondary = document.getElementById("navigation-secondary");
    const nutBam = document.querySelector(".header-secondary-main-content-bottom-button");
    const noiDung = document.getElementById("navigation-secondary");

    const triggerPointInVw = 90;
    const triggerPointInPx = (window.innerWidth / 100) * triggerPointInVw;
    
    function handleScroll() {
        if (window.scrollY > triggerPointInPx) {
            headerSecondary.classList.add("header-secondary-show");
        } else {
            headerSecondary.classList.remove("header-secondary-show");
            // Ẩn luôn nav secondary khi scroll lên trên
            if(navigationSecondary) navigationSecondary.classList.remove("navigation-secondary-show");
            if(nutBam) nutBam.classList.remove("close");
        }
    }

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    if (nutBam && noiDung) {
        nutBam.addEventListener("click", function() {
            noiDung.classList.toggle("navigation-secondary-show");
            nutBam.classList.toggle("close");
        });
    }

    // --- 2. CHỨC NĂNG TÌM KIẾM (MỚI) ---
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");
    const searchBtn = document.querySelector(".header-secondary-main-content-bottom-search-text");

    function handleSearch() {
        const keyword = searchInput.value.trim();
        if (keyword) {
            // Chuyển hướng sang trang Brand Page kèm từ khóa tìm kiếm
            window.location.href = `/_CyberCorePage/Product_Brand_Page/html/page.html?search=${encodeURIComponent(keyword)}`;
        }
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener("click", handleSearch);
        searchInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                handleSearch();
            }
        });
    }

    // --- 3. CẬP NHẬT ICON GIỎ HÀNG TỪ LOCALSTORAGE (MỚI) ---
    updateCartBadge();
});

// Hàm cập nhật số lượng badge giỏ hàng (được gọi từ các file khác)
function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartBadge = document.querySelector('.header-secondary-main-content-top-right-cart-number');
    const cartIcon = document.querySelector('.header-secondary-main-content-top-right-cart');

    if (cartBadge) {
        cartBadge.textContent = totalItems;
        if (totalItems > 0) {
            cartBadge.classList.add('numbershow');
            if(cartIcon) cartIcon.classList.add('cartshow');
        } else {
            cartBadge.classList.remove('numbershow');
            if(cartIcon) cartIcon.classList.remove('cartshow');
        }
    }
}