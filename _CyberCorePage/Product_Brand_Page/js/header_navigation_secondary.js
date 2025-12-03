//---Hiệu ứng cho thanh Navigation Secondary & Chức năng chung---//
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

    // 2. Chức năng Tìm kiếm (Redirect về chính trang này kèm tham số)
    const searchInput = document.querySelector(".header-secondary-main-content-bottom-search-input");
    const searchBtn = document.querySelector(".header-secondary-main-content-bottom-search-text");

    function handleSearch() {
        const keyword = searchInput.value.trim();
        if (keyword) {
            // Reload trang hiện tại với tham số search
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.set('search', keyword);
            window.location.href = currentUrl.toString();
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

    // 3. Cập nhật Badge Giỏ hàng từ LocalStorage
    updateCartBadge();
});

// Hàm cập nhật số lượng trên icon giỏ hàng (được gọi từ content.js khi thêm sp)
function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartBadge = document.querySelector('.header-secondary-main-content-top-right-cart-number'); // Class badge cũ (nếu có)
    // Hoặc tạo badge giả lập nếu CSS chưa hỗ trợ class cụ thể, dựa trên code HTML bạn cung cấp:
    const cartIcon = document.querySelector('.header-secondary-main-content-top-right-cart');
    
    // Kiểm tra cấu trúc HTML hiện tại (page.html không thấy thẻ span số lượng trong cart icon, ta sẽ dùng pseudo-element hoặc thêm class)
    // Tuy nhiên, để đơn giản, ta sẽ set title hoặc check class badge nếu bạn đã thêm ở các trang khác.
    // Dựa trên file header_navigation_secondary.css, cart::after hiển thị text "Giỏ hàng".
    // Ta sẽ update text này hoặc tạo style riêng.
    
    // Vì CSS hiện tại dùng ::after cho text hover, ta sẽ không can thiệp sâu CSS.
    // Ta sẽ tìm thẻ span số lượng nếu nó tồn tại (giống trang Home).
    // Nếu không, ta tạm bỏ qua hiển thị số trên icon ở trang này, hoặc bạn cần thêm thẻ span vào HTML giống trang Home.
    
    // Logic tương thích với trang Home (nếu HTML giống nhau):
    if (cartIcon) {
        cartIcon.setAttribute('data-count', totalItems); 
        // Bạn có thể thêm CSS: .header-secondary-main-content-top-right-cart[data-count]:not([data-count="0"])::before { content: attr(data-count); ... }
    }
}