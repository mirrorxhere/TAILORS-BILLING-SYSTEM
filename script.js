const itemsGrid = document.getElementById("itemsGrid");
const itemSearch = document.getElementById("itemSearch");

const customerName = document.getElementById("customerName");
const customerPhone = document.getElementById("customerPhone");
const billNo = document.getElementById("billNo");
const billDate = document.getElementById("billDate");

const editableBillBody = document.getElementById("editableBillBody");

const discountInput = document.getElementById("discountInput");
const advanceInput = document.getElementById("advanceInput");

const subtotalText = document.getElementById("subtotalText");
const discountText = document.getElementById("discountText");
const grandTotalText = document.getElementById("grandTotalText");
const advanceText = document.getElementById("advanceText");
const balanceText = document.getElementById("balanceText");

const finishBtn = document.getElementById("finishBtn");
const printBtn = document.getElementById("printBtn");
const resetBtn = document.getElementById("resetBtn");

const billPaper = document.getElementById("billPaper");
const downloadArea = document.getElementById("downloadArea");
const generatedBillImage = document.getElementById("generatedBillImage");
const downloadBtn = document.getElementById("downloadBtn");

const previewCustomerName = document.getElementById("previewCustomerName");
const previewCustomerPhone = document.getElementById("previewCustomerPhone");
const previewBillNo = document.getElementById("previewBillNo");
const previewBillDate = document.getElementById("previewBillDate");
const previewBillBody = document.getElementById("previewBillBody");

const previewSubtotal = document.getElementById("previewSubtotal");
const previewDiscount = document.getElementById("previewDiscount");
const previewGrandTotal = document.getElementById("previewGrandTotal");
const previewAdvance = document.getElementById("previewAdvance");
const previewBalance = document.getElementById("previewBalance");

/* 80MM THERMAL BILL ELEMENTS */
const thermalBill = document.getElementById("thermalBill");
const thermalBillNo = document.getElementById("thermalBillNo");
const thermalBillDate = document.getElementById("thermalBillDate");
const thermalCustomerName = document.getElementById("thermalCustomerName");
const thermalCustomerPhone = document.getElementById("thermalCustomerPhone");
const thermalBillBody = document.getElementById("thermalBillBody");

const thermalSubtotal = document.getElementById("thermalSubtotal");
const thermalDiscount = document.getElementById("thermalDiscount");
const thermalGrandTotal = document.getElementById("thermalGrandTotal");
const thermalAdvance = document.getElementById("thermalAdvance");
const thermalBalance = document.getElementById("thermalBalance");

let cart = [];

/* Safe fallback image */
const fallbackImage =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
            <rect width="100%" height="100%" fill="#111827"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
            font-size="32" fill="#fbbf24" font-family="Arial">Tailor Item</text>
        </svg>
    `);

function money(value) {
    const number = Number(value) || 0;
    return "₹" + number.toFixed(2);
}

function moneyPrint(value) {
    const number = Number(value) || 0;
    return "₹" + number.toFixed(0);
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function createBillNumber() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const date = String(now.getDate()).padStart(2, "0");
    const time =
        String(now.getHours()).padStart(2, "0") +
        String(now.getMinutes()).padStart(2, "0");

    return `TB-${year}${month}${date}-${time}`;
}

function setTodayDate() {
    const today = new Date();

    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");

    billDate.value = `${yyyy}-${mm}-${dd}`;
}

function renderItems() {
    const searchValue = itemSearch.value.trim().toLowerCase();

    const filteredItems = tailoringItems.filter(item => {
        return (
            item.name.toLowerCase().includes(searchValue) ||
            item.category.toLowerCase().includes(searchValue)
        );
    });

    if (filteredItems.length === 0) {
        itemsGrid.innerHTML = `<p class="empty-cart">No items found</p>`;
        return;
    }

    itemsGrid.innerHTML = filteredItems.map(item => `
        <div class="item-card">
            <img 
                class="item-img" 
                src="${escapeHTML(item.img)}" 
                alt="${escapeHTML(item.name)}"
                onerror="this.onerror=null; this.src='${fallbackImage}'"
            >

            <div class="item-content">
                <h3>${escapeHTML(item.name)}</h3>
                <p class="item-category">${escapeHTML(item.category)}</p>

                <div class="item-bottom">
                    <span class="item-price">${money(item.rate)}</span>
                    <button class="add-btn" data-id="${escapeHTML(item.id)}">Add</button>
                </div>
            </div>
        </div>
    `).join("");

    document.querySelectorAll(".add-btn").forEach(button => {
        button.addEventListener("click", () => {
            addToCart(button.dataset.id);
        });
    });
}

function addToCart(itemId) {
    const item = tailoringItems.find(product => product.id === itemId);

    if (!item) {
        alert("Item not found");
        return;
    }

    const existingItem = cart.find(row => row.id === item.id);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            lineId: Date.now().toString() + Math.random().toString(16).slice(2),
            id: item.id,
            name: item.name,
            category: item.category,
            qty: 1,
            rate: Number(item.rate)
        });
    }

    renderEditableBill();
    updateBill();
}

function renderEditableBill() {
    if (cart.length === 0) {
        editableBillBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cart">No items added</td>
            </tr>
        `;
        return;
    }

    editableBillBody.innerHTML = cart.map(row => `
        <tr>
            <td>
                <span class="bill-item-name">${escapeHTML(row.name)}</span>
                <span class="bill-item-cat">${escapeHTML(row.category)}</span>
            </td>

            <td>
                <input 
                    type="number" 
                    class="small-input qty-input" 
                    min="1" 
                    value="${row.qty}"
                    data-line="${row.lineId}"
                    data-field="qty"
                >
            </td>

            <td>
                <input 
                    type="number" 
                    class="small-input rate-input" 
                    min="0" 
                    value="${row.rate}"
                    data-line="${row.lineId}"
                    data-field="rate"
                >
            </td>

            <td data-amount="${row.lineId}">
                ${money(row.qty * row.rate)}
            </td>

            <td>
                <button class="remove-btn" data-remove="${row.lineId}">X</button>
            </td>
        </tr>
    `).join("");
}

function calculateTotals() {
    const subtotal = cart.reduce((sum, row) => {
        return sum + Number(row.qty) * Number(row.rate);
    }, 0);

    const discount = Number(discountInput.value) || 0;
    const advance = Number(advanceInput.value) || 0;

    const grandTotal = Math.max(subtotal - discount, 0);
    const balance = Math.max(grandTotal - advance, 0);

    return {
        subtotal,
        discount,
        advance,
        grandTotal,
        balance
    };
}

function updateBill() {
    const totals = calculateTotals();

    subtotalText.textContent = money(totals.subtotal);
    discountText.textContent = money(totals.discount);
    grandTotalText.textContent = money(totals.grandTotal);
    advanceText.textContent = money(totals.advance);
    balanceText.textContent = money(totals.balance);

    updatePreviewBill(totals);
    updateThermalBill(totals);
}

function updatePreviewBill(totals) {
    previewCustomerName.textContent = customerName.value.trim() || "-";
    previewCustomerPhone.textContent = customerPhone.value.trim() || "-";
    previewBillNo.textContent = billNo.value.trim() || "-";
    previewBillDate.textContent = billDate.value || "-";

    if (cart.length === 0) {
        previewBillBody.innerHTML = `
            <tr>
                <td colspan="5">No items added</td>
            </tr>
        `;
    } else {
        previewBillBody.innerHTML = cart.map((row, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(row.name)}</td>
                <td>${row.qty}</td>
                <td>${money(row.rate)}</td>
                <td>${money(row.qty * row.rate)}</td>
            </tr>
        `).join("");
    }

    previewSubtotal.textContent = money(totals.subtotal);
    previewDiscount.textContent = money(totals.discount);
    previewGrandTotal.textContent = money(totals.grandTotal);
    previewAdvance.textContent = money(totals.advance);
    previewBalance.textContent = money(totals.balance);
}

function updateThermalBill(totals) {
    if (!thermalBill) return;

    thermalBillNo.textContent = billNo.value.trim() || "-";
    thermalBillDate.textContent = billDate.value || "-";
    thermalCustomerName.textContent = customerName.value.trim() || "-";
    thermalCustomerPhone.textContent = customerPhone.value.trim() || "-";

    if (cart.length === 0) {
        thermalBillBody.innerHTML = `
            <tr>
                <td colspan="4">No items</td>
            </tr>
        `;
    } else {
        thermalBillBody.innerHTML = cart.map(row => `
            <tr>
                <td class="thermal-item-name">${escapeHTML(row.name)}</td>
                <td>${row.qty}</td>
                <td>${moneyPrint(row.rate)}</td>
                <td>${moneyPrint(row.qty * row.rate)}</td>
            </tr>
        `).join("");
    }

    thermalSubtotal.textContent = moneyPrint(totals.subtotal);
    thermalDiscount.textContent = moneyPrint(totals.discount);
    thermalGrandTotal.textContent = moneyPrint(totals.grandTotal);
    thermalAdvance.textContent = moneyPrint(totals.advance);
    thermalBalance.textContent = moneyPrint(totals.balance);
}

/* EDIT QTY AND RATE */
editableBillBody.addEventListener("input", event => {
    const input = event.target;

    if (!input.dataset.line || !input.dataset.field) return;

    const lineId = input.dataset.line;
    const field = input.dataset.field;

    const row = cart.find(item => item.lineId === lineId);

    if (!row) return;

    let value = Number(input.value);

    if (field === "qty") {
        value = Math.max(value, 1);
        row.qty = value;
    }

    if (field === "rate") {
        value = Math.max(value, 0);
        row.rate = value;
    }

    const amountCell = document.querySelector(`[data-amount="${lineId}"]`);

    if (amountCell) {
        amountCell.textContent = money(row.qty * row.rate);
    }

    updateBill();
});

/* REMOVE ITEM */
editableBillBody.addEventListener("click", event => {
    const removeId = event.target.dataset.remove;

    if (!removeId) return;

    cart = cart.filter(row => row.lineId !== removeId);

    renderEditableBill();
    updateBill();
});

/* LIVE INPUT UPDATES */
customerName.addEventListener("input", updateBill);
customerPhone.addEventListener("input", updateBill);
billNo.addEventListener("input", updateBill);
billDate.addEventListener("input", updateBill);
discountInput.addEventListener("input", updateBill);
advanceInput.addEventListener("input", updateBill);

itemSearch.addEventListener("input", renderItems);

/* CREATE JPG BILL */
finishBtn.addEventListener("click", async () => {
    if (cart.length === 0) {
        alert("Please add at least one item before finishing the bill.");
        return;
    }

    updateBill();

    finishBtn.disabled = true;
    finishBtn.textContent = "Creating Bill...";

    try {
        const canvas = await html2canvas(billPaper, {
            backgroundColor: "#ffffff",
            scale: 2,
            useCORS: true
        });

        const imageData = canvas.toDataURL("image/jpeg", 0.95);

        generatedBillImage.src = imageData;
        downloadBtn.href = imageData;
        downloadBtn.download = `${billNo.value || "tailor-bill"}.jpg`;

        downloadArea.classList.remove("hidden");

        downloadArea.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error(error);
        alert("Bill image creation failed. Please check your browser or image paths.");
    }

    finishBtn.disabled = false;
    finishBtn.textContent = "Finish & Create Bill JPG";
});

/* PRINT 80MM THERMAL BILL */
printBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Please add at least one item before printing the bill.");
        return;
    }

    updateBill();

    setTimeout(() => {
        window.print();
    }, 200);
});

/* RESET FULL BILL */
resetBtn.addEventListener("click", () => {
    const confirmReset = confirm("Do you want to clear this bill?");

    if (!confirmReset) return;

    cart = [];

    customerName.value = "";
    customerPhone.value = "";
    billNo.value = createBillNumber();
    setTodayDate();

    discountInput.value = 0;
    advanceInput.value = 0;

    downloadArea.classList.add("hidden");
    generatedBillImage.src = "";
    downloadBtn.href = "";

    renderEditableBill();
    updateBill();
});

function initApp() {
    billNo.value = createBillNumber();
    setTodayDate();

    renderItems();
    renderEditableBill();
    updateBill();
}

initApp();