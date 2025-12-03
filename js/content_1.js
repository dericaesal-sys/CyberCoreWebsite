document.addEventListener("DOMContentLoaded", function() {
    // --- 1. GIỮ NGUYÊN LOGIC CHUYỂN TAB CŨ ---
    const btnAs = document.querySelectorAll(".content-1-line-row-extend-navigation-sale");
    const btnBs = document.querySelectorAll(".content-1-line-row-extend-navigation-freeship");
    const divA = document.getElementById("content-1-sale");
    const divB = document.getElementById("content-1-freeship");
    
    // Nếu không tìm thấy phần tử thì thôi (để tránh lỗi)
    if (divA && divB) {
        const allContentDivs = [divA, divB];
        function showContent(divToShow) {
            allContentDivs.forEach(div => div.classList.remove('show'));
            divToShow.classList.add('show');
        }
        btnAs.forEach(btnA => btnA.addEventListener("click", () => showContent(divA)));
        btnBs.forEach(btnB => btnB.addEventListener("click", () => showContent(divB)));
    }

    // --- 2. CẬP NHẬT LOGIC THÊM VÀO GIỎ HÀNG (QUAN TRỌNG) ---
    // Tìm tất cả các nút có class thêm giỏ hàng cũ
    const addButtons = document.querySelectorAll('.content-1-line-row-shopping');

    addButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Tìm thẻ cha chứa thông tin sản phẩm
            const productCard = e.target.closest('.content-1-line-row');
            
            if (productCard) {
                // Lấy thông tin trực tiếp từ HTML tĩnh
                const name = productCard.querySelector('.content-1-line-row-name').innerText.trim();
                const priceText = productCard.querySelector('.content-1-line-row-sale').innerText; // Lấy giá sale
                const price = parseInt(priceText.replace(/[^\d]/g, '')); // Xóa chữ 'đ' lấy số
                const image = productCard.querySelector('.content-1-line-row-img img').src;

                // Gọi hàm thêm vào giỏ chung
                addToCartFromHTML(name, price, image);
            }
        });
    });
});

// Hàm thêm vào giỏ (Dùng chung cho trang chủ)
function addToCartFromHTML(name, price, image) {
    let cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    
    // Kiểm tra sản phẩm đã có chưa
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            image: image,
            quantity: 1,
            // Vì trang chủ tĩnh không có ID chuẩn từ DB, ta tạm dùng tên làm ID hoặc để trống
            id: name.replace(/\s+/g, '-').toLowerCase() 
        });
    }

    // Lưu lại và cập nhật icon
    localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
    if(typeof updateCartBadge === 'function') updateCartBadge();
    
    alert(`Đã thêm "${name}" vào giỏ hàng!`);
}