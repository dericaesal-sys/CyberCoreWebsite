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

    // --- 2. Chức năng Tìm Kiếm ---
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");
    const searchBtn = document.querySelector(".header-secondary-main-content-bottom-search-text");

    function handleSearch() {
        const keyword = searchInput.value.trim();
        if (keyword) {
            // Chuyển hướng sang trang danh sách sản phẩm (Brand Page) kèm tham số tìm kiếm
            // Lưu ý: Đường dẫn này dựa trên cấu trúc thư mục bạn cung cấp ở bài trước
            window.location.href = `/_CyberCorePage/Product_Brand_Page/html/page.html?search=${encodeURIComponent(keyword)}`;
        }
    }

    if (searchBtn && searchInput) {
        // Bắt sự kiện click vào nút tìm kiếm
        searchBtn.addEventListener("click", handleSearch);

        // Bắt sự kiện nhấn Enter trong ô input
        searchInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                handleSearch();
            }
        });
    }
});