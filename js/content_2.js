document.addEventListener("DOMContentLoaded", () => {
    updateHotProductsContent();
});

async function updateHotProductsContent() {
    try {
        // 1. Gọi API lấy danh sách sản phẩm HOT từ Database
        // Lưu ý: Đảm bảo bạn đã nạp dữ liệu có isHot: true vào DB
        const res = await fetch('https://cybercore-backend-cprt.onrender.com/api/products?isHot=true');
        const products = await res.json();

        // 2. Lấy danh sách các "ô" hiển thị sản phẩm trên giao diện cũ
        // Class này dựa trên file CSS bạn đã gửi: .content-2-line-row-product
        const productSlots = document.querySelectorAll('.content-2-line-row-product');

        // 3. Duyệt qua từng ô và điền dữ liệu vào
        productSlots.forEach((slot, index) => {
            // Kiểm tra xem có sản phẩm tương ứng trong Database không
            if (index < products.length) {
                const p = products[index];

                // Tìm các thành phần con trong ô đó để thay thế
                const img = slot.querySelector('.content-2-line-row-product-picture');
                const name = slot.querySelector('.content-2-line-row-product-name');
                const price = slot.querySelector('.content-2-line-row-product-price');

                // Cập nhật dữ liệu mới
                if (img) img.src = p.imageUrl;
                if (name) name.textContent = p.name;
                if (price) price.textContent = parseInt(p.price).toLocaleString('vi-VN') + ' đ';

                // Cập nhật đường dẫn khi bấm vào (sang trang chi tiết)
                // Ưu tiên dùng _id của MongoDB, nếu không có thì dùng id cũ
                const productId = p._id || p.id;
                slot.href = `/_CyberCorePage/Product_Single_Page/html/page.html?id=${productId}`;
                
                // Đảm bảo ô này hiện lên (phòng trường hợp bị ẩn trước đó)
                slot.style.display = 'flex';
            } else {
                // Nếu Database ít sản phẩm hơn số ô trên giao diện -> Ẩn bớt ô thừa đi
                // Hoặc bạn có thể để nguyên dữ liệu mẫu nếu muốn giao diện luôn đầy đặn
                // slot.style.display = 'none'; 
            }
        });

    } catch (err) {
        console.error("Lỗi cập nhật sản phẩm nổi bật:", err);
    }
}