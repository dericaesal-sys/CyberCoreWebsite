//---Hiệu ứng cho thanh Navigation Secondary & Chức năng Tìm kiếm---//
document.addEventListener("DOMContentLoaded", function() {
    // 1. Xử lý Toggle Menu
    const nutBam = document.querySelector(".header-secondary-main-content-bottom-button");
    const noiDung = document.getElementById("navigation-secondary");

    if (nutBam && noiDung) {
        nutBam.addEventListener("click", function() {
            noiDung.classList.toggle("navigation-secondary-show");
            nutBam.classList.toggle("close");
        });
    }

    // 2. Xử lý Tìm kiếm (Redirect về trang Brand Page)
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");
    const searchBtn = document.querySelector(".header-secondary-main-content-bottom-search-text");

    function handleSearch() {
        const keyword = searchInput.value.trim();
        if (keyword) {
            // Chuyển hướng sang trang Brand Page kèm từ khóa
            // Đảm bảo đường dẫn này đúng với cấu trúc thư mục của bạn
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
});