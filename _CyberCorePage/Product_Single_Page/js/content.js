document.addEventListener("DOMContentLoaded", async function() {
    // 1. Lấy ID sản phẩm từ URL
    const urlParams = new URLSearchParams(window.location.search);
    // Ưu tiên lấy 'id' (cũ) hoặc '_id' (mongo) nếu có
    const productId = urlParams.get('id');

    if (!productId) {
        alert("Không tìm thấy mã sản phẩm!");
        window.location.href = "/"; // Quay về trang chủ nếu không có ID
        return;
    }

    try {
        // 2. Gọi API lấy thông tin chi tiết
        // Lưu ý: Đảm bảo Server đang chạy ở port 5000
        const res = await fetch(`https://cybercore-backend-cprt.onrender.com/api/products/${productId}`);
        
        if (!res.ok) throw new Error("Sản phẩm không tồn tại hoặc lỗi Server");

        const product = await res.json();
        
        // 3. Điền dữ liệu vào giao diện (DOM Mapping)
        renderProductDetails(product);

    } catch (error) {
        console.error(error);
        document.querySelector('.product-container').innerHTML = 
            `<p style="text-align:center; padding:50px; color:red;">Lỗi: ${error.message}</p>`;
    }
});

// Hàm hiển thị dữ liệu lên HTML
function renderProductDetails(product) {
    // Cập nhật Tiêu đề & Tên
    document.title = product.name + " - CyberCore";
    const titleEl = document.querySelector(".product-info-title");
    if(titleEl) titleEl.innerText = product.name;

    // Cập nhật Ảnh
    const mainImg = document.querySelector(".product-gallery-main img");
    if(mainImg) mainImg.src = product.imageUrl;

    // Cập nhật Giá
    const priceEl = document.getElementById("unitPrice");
    const totalEl = document.getElementById("total");
    
    // Format tiền Việt
    const formatVND = (price) => parseInt(price).toLocaleString('vi-VN') + " đ";
    
    if(priceEl) priceEl.innerText = formatVND(product.price);
    if(totalEl) totalEl.innerText = formatVND(product.price); // Mặc định số lượng 1

    // Cập nhật Tình trạng kho
    // Tìm thẻ hiển thị tình trạng (nếu trang của bạn có class này, nếu không có thể bỏ qua)
    const statusEl = document.querySelector(".product-status");
    if(statusEl) {
        statusEl.innerText = product.inStock ? "Còn hàng" : "Hết hàng";
        statusEl.style.color = product.inStock ? "#285fb8" : "red";
    }

    // --- 4. XỬ LÝ SỐ LƯỢNG & NÚT MUA ---
    const qtyInput = document.getElementById("qty");
    const incBtn = document.getElementById("inc");
    const decBtn = document.getElementById("dec");
    const addBtn = document.getElementById("addBtn");

    let quantity = 1;

    // Hàm cập nhật tổng tiền khi đổi số lượng
    const updateTotalPrice = () => {
        if(totalEl) totalEl.innerText = formatVND(product.price * quantity);
    };

    if(incBtn) incBtn.onclick = () => { quantity++; qtyInput.value = quantity; updateTotalPrice(); };
    if(decBtn) decBtn.onclick = () => { if(quantity > 1) quantity--; qtyInput.value = quantity; updateTotalPrice(); };
    
    if(qtyInput) {
        qtyInput.oninput = function() {
            let val = parseInt(this.value);
            if(isNaN(val) || val < 1) val = 1;
            quantity = val;
            updateTotalPrice();
        };
    }

    // Xử lý nút Thêm vào giỏ
    if(addBtn) {
        // Gán dữ liệu vào nút để dùng khi click
        addBtn.onclick = () => {
            addToCartSinglePage(product, quantity);
        };

        if(!product.inStock) {
            addBtn.disabled = true;
            addBtn.innerText = "Hết hàng";
            addBtn.style.backgroundColor = "#ccc";
            addBtn.style.cursor = "not-allowed";
        }
    }
}

// Hàm thêm vào giỏ hàng (Phiên bản dành riêng cho trang Chi tiết)
function addToCartSinglePage(product, qty) {
    let cart = JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
    
    // Tìm xem sản phẩm đã có trong giỏ chưa
    // So sánh cả id cũ và _id mới cho chắc chắn
    const existingItem = cart.find(item => item.id === product.id || item.id === product._id || item.name === product.name);

    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({
            // Lưu ID chuẩn của MongoDB để sau này dễ xử lý đơn hàng
            id: product._id || product.id, 
            name: product.name,
            price: product.price,
            image: product.imageUrl,
            quantity: qty
        });
    }

    localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
    
    // Cập nhật số trên header (nếu file header_navigation_secondary.js đã được nhúng)
    if(typeof window.updateCartBadge === 'function') {
        window.updateCartBadge();
    }

    alert(`Đã thêm ${qty} sản phẩm "${product.name}" vào giỏ hàng!`);
}