document.addEventListener("DOMContentLoaded", () => {
    loadCartFromStorage();
    setupEventListeners();
});

// 1. Lấy dữ liệu
function getCartData() {
    return JSON.parse(localStorage.getItem('cyberCoreCart')) || [];
}

function saveCartData(cart) {
    localStorage.setItem('cyberCoreCart', JSON.stringify(cart));
}

function formatVND(amount) {
    return parseInt(amount).toLocaleString('vi-VN') + "₫";
}

// 2. Hàm Render Chính
function loadCartFromStorage() {
    const cart = getCartData();
    const cartContainer = document.querySelector('.giohang-tong');
    const invoiceTable = document.getElementById('hoadon-chi-tiet');
    
    // Xóa nội dung mẫu trong HTML
    if(cartContainer) cartContainer.innerHTML = '';
    if(invoiceTable) invoiceTable.innerHTML = '';

    // Nếu giỏ hàng trống
    if (cart.length === 0) {
        if(cartContainer) cartContainer.innerHTML = '<p style="text-align:center; padding: 40px; font-size: 18px; color: #666;">Giỏ hàng của bạn đang trống.</p>';
        updateCartDisplay();
        return;
    }

    // --- RENDER 1: DANH SÁCH SẢN PHẨM (Bên Trái) ---
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        
        // HTML cho danh sách sản phẩm
        const listHtml = `
            <div class="giohang-hang" style="border-bottom: 1px solid #ddd; padding: 15px 0; display: flex; align-items: center;">
                <div class="giohang-hinh" style="width: 15%;">
                    <img src="${item.image || 'placeholder.jpg'}" alt="${item.name}" style="width: 100%; object-fit: contain;">
                </div>
                <div class="giohang-info" style="width: 40%; padding-left: 15px;">
                    <div class="giohang-tieude" style="font-weight: bold; color: #1d2449;">${item.name}</div>
                    <div class="giohang-dongia" style="color: #666;">${formatVND(item.price)}</div>
                </div>
                <div class="giohang-khoisl" style="width: 25%; display: flex; align-items: center; justify-content: center;">
                    <button class="btn-decrease" data-index="${index}" style="width: 30px; height: 30px; cursor: pointer;">-</button>
                    <span style="margin: 0 10px; font-weight: bold;">${item.quantity}</span>
                    <button class="btn-increase" data-index="${index}" style="width: 30px; height: 30px; cursor: pointer;">+</button>
                </div>
                <div class="giohang-tonggia" style="width: 15%; text-align: right; font-weight: bold; color: #1a73e8;">
                    ${formatVND(itemTotal)}
                </div>
                <div class="giohang-xoa" style="width: 5%; text-align: right;">
                    <button class="btn-remove" data-index="${index}" style="color: red; background: none; border: none; cursor: pointer; font-size: 18px;">&times;</button>
                </div>
            </div>
        `;
        cartContainer.insertAdjacentHTML('beforeend', listHtml);

        // --- RENDER 2: BẢNG HÓA ĐƠN (Bên Phải) ---
        const tableRow = `
            <tr>
                <td style="text-align: left; padding: 8px;">${item.name}</td>
                <td style="text-align: center; padding: 8px;">${item.quantity}</td>
                <td style="text-align: right; padding: 8px;">${formatVND(item.price)}</td>
                <td style="text-align: right; padding: 8px;">${formatVND(itemTotal)}</td>
            </tr>
        `;
        invoiceTable.insertAdjacentHTML('beforeend', tableRow);
    });

    updateCartDisplay();
}

// 3. Xử lý sự kiện (Click)
function setupEventListeners() {
    const cartContainer = document.querySelector('.giohang-tong');
    if(!cartContainer) return;

    cartContainer.addEventListener('click', (e) => {
        const target = e.target;
        const index = target.getAttribute('data-index');
        
        // Nếu không bấm vào nút có data-index thì bỏ qua
        if (index === null) return;

        const cart = getCartData();

        if (target.classList.contains('btn-increase')) {
            cart[index].quantity += 1;
        } else if (target.classList.contains('btn-decrease')) {
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                if (confirm('Xóa sản phẩm này khỏi giỏ hàng?')) cart.splice(index, 1);
            }
        } else if (target.classList.contains('btn-remove')) {
            if (confirm('Xóa sản phẩm này khỏi giỏ hàng?')) cart.splice(index, 1);
        }

        saveCartData(cart);
        loadCartFromStorage(); // Vẽ lại giao diện
    });
}

// 4. Cập nhật Tổng tiền
function updateCartDisplay() {
    const cart = getCartData();
    let totalMoney = 0;
    let totalQty = 0;

    cart.forEach(item => {
        totalMoney += item.quantity * item.price;
        totalQty += item.quantity;
    });

    // Lấy giá trị ship
    const shippingSelect = document.getElementById("shipping");
    const shippingFee = shippingSelect ? parseInt(shippingSelect.value) : 0;
    
    // Tính giảm giá (Giả sử nhập mã CYBERCORE giảm 10%)
    const discountInput = document.getElementById("discount");
    let discountAmount = 0;
    if(discountInput && discountInput.value.toUpperCase() === 'CYBERCORE') {
        discountAmount = totalMoney * 0.1;
    }

    const finalTotal = totalMoney + shippingFee - discountAmount;

    // Gán vào HTML
    document.getElementById("hoadon-sanpham").textContent = cart.length;
    document.getElementById("hoadon-soluong").textContent = totalQty;
    document.getElementById("tong-sanpham").textContent = formatVND(totalMoney);
    document.getElementById("phi-ship").textContent = formatVND(shippingFee);
    document.getElementById("giam-gia").textContent = "-" + formatVND(discountAmount);
    document.getElementById("tong-thanhtoan").textContent = formatVND(finalTotal);
    
    // Cập nhật số trên icon giỏ hàng header
    const cartCount = document.getElementById("giohang-count");
    if(cartCount) cartCount.textContent = totalQty;
    
    // Cập nhật header chung (nếu có file header riêng)
    const headerBadge = document.querySelector('.header-secondary-main-content-top-right-cart-number');
    if(headerBadge) {
        headerBadge.textContent = totalQty;
        if(totalQty > 0) headerBadge.classList.add('numbershow');
        else headerBadge.classList.remove('numbershow');
    }
}

// Hàm cập nhật khi thay đổi ship hoặc mã giảm giá (gắn trong HTML onchange/oninput)
window.updateTotalBreakdown = updateCartDisplay;

// 5. Thanh toán
window.confirmPayment = async function() {
    const cart = getCartData();
    if (cart.length === 0) {
        alert("Giỏ hàng trống!");
        return;
    }

    const orderData = {
        customerName: "Khách vãng lai",
        date: new Date(),
        total: document.getElementById("tong-thanhtoan").textContent,
        items: cart
    };

    try {
        const res = await fetch('https://cybercore-backend-cprt.onrender.com/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        const result = await res.json();
        
        if(result.success) {
            alert("✅ Đặt hàng thành công!");
            localStorage.removeItem('cyberCoreCart');
            loadCartFromStorage();
        } else {
            alert("Lỗi: " + result.message);
        }
    } catch (err) {
        alert("Lỗi kết nối Server! Vui lòng kiểm tra lại.");
        console.error(err);
    }
};