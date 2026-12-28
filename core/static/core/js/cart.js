/*
 * Khana Khazana — simple client-side cart using localStorage.
 *
 * No backend database or auth is needed yet: items persist in the browser so
 * the navbar badge stays in sync across Home, Menu, Tracking, Reserve, Contact,
 * and Cart pages.
 */
(() => {
    const STORAGE_KEY = "khana_khazana_cart";
    const FREE_DELIVERY_THRESHOLD = 500;
    const DELIVERY_FEE = 40;
    const GST_RATE = 0.05;

    let toastTimer = null;

    function loadCart() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveCart(items) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // Ignore storage errors in restricted browsing modes.
        }
        updateBadges(items);
    }

    function getTotalCount(items) {
        return items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    }

    function formatINR(amount) {
        return `\u20B9${Math.round(amount)}`;
    }

    function showToast(message) {
        const toast = document.getElementById("toast");
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 2200);
    }

    function updateBadges(items = loadCart()) {
        const total = getTotalCount(items);
        document.querySelectorAll("[data-cart-count]").forEach((el) => {
            el.textContent = String(total);
        });
        document.querySelectorAll("[data-cart-status]").forEach((el) => {
            el.textContent = `Cart, ${total} item${total === 1 ? "" : "s"}`;
        });
    }

    function addToCart(dish) {
        const items = loadCart();
        const existing = items.find((item) => item.id === dish.id);
        if (existing) {
            existing.qty += 1;
        } else {
            items.push({ ...dish, qty: 1 });
        }
        saveCart(items);
        showToast(`Added ${dish.name} to cart`);
    }

    function changeQty(id, delta) {
        const items = loadCart()
            .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
            .filter((item) => item.qty > 0);
        saveCart(items);
        renderCartPage();
    }

    function removeItem(id) {
        const items = loadCart().filter((item) => item.id !== id);
        saveCart(items);
        renderCartPage();
    }

    function buildCartRow(item) {
        const li = document.createElement("li");
        li.className = "flex flex-col gap-3 rounded-lg border border-cream-border bg-cream-soft p-4 sm:flex-row sm:items-center sm:justify-between";

        const info = document.createElement("div");
        info.className = "flex items-center gap-3";

        const dot = document.createElement("span");
        dot.className = `h-2.5 w-2.5 shrink-0 rounded-full ${item.isVeg ? "bg-emerald-700" : "bg-red-700"}`;
        dot.setAttribute("aria-hidden", "true");

        const textWrap = document.createElement("div");
        const name = document.createElement("h3");
        name.className = "text-sm font-bold text-stone-900";
        name.textContent = item.name;
        const unit = document.createElement("p");
        unit.className = "text-xs text-stone-700";
        unit.textContent = `${formatINR(item.price)} each`;
        textWrap.append(name, unit);
        info.append(dot, textWrap);

        const controls = document.createElement("div");
        controls.className = "flex items-center justify-between gap-4 sm:justify-end";

        const qtyGroup = document.createElement("div");
        qtyGroup.className = "inline-flex items-center rounded-md border border-cream-border bg-white";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "h-8 w-8 cursor-pointer text-sm font-bold text-stone-900 hover:bg-cream";
        minusBtn.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
        minusBtn.textContent = "\u2212";
        minusBtn.addEventListener("click", () => changeQty(item.id, -1));

        const qtyVal = document.createElement("span");
        qtyVal.className = "w-8 text-center text-sm font-semibold text-stone-900";
        qtyVal.textContent = String(item.qty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "h-8 w-8 cursor-pointer text-sm font-bold text-stone-900 hover:bg-cream";
        plusBtn.setAttribute("aria-label", `Increase quantity of ${item.name}`);
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => changeQty(item.id, 1));

        qtyGroup.append(minusBtn, qtyVal, plusBtn);

        const lineTotal = document.createElement("span");
        lineTotal.className = "min-w-16 text-right text-sm font-bold text-saffron";
        lineTotal.textContent = formatINR(item.price * item.qty);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "cursor-pointer text-xs font-semibold text-stone-600 hover:text-red-700";
        removeBtn.setAttribute("aria-label", `Remove ${item.name}`);
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => removeItem(item.id));

        controls.append(qtyGroup, lineTotal, removeBtn);
        li.append(info, controls);
        return li;
    }

    function renderCartPage() {
        const listEl = document.getElementById("cart-items-list");
        const emptyEl = document.getElementById("cart-empty");
        const contentEl = document.getElementById("cart-content");
        if (!listEl || !emptyEl || !contentEl) return;

        const items = loadCart();
        listEl.innerHTML = "";

        if (items.length === 0) {
            emptyEl.hidden = false;
            contentEl.hidden = true;
            return;
        }

        emptyEl.hidden = true;
        contentEl.hidden = false;

        items.forEach((item) => listEl.appendChild(buildCartRow(item)));

        const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
        const tax = Math.round(subtotal * GST_RATE);
        const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
        const total = subtotal + tax + delivery;

        document.getElementById("cart-subtotal").textContent = formatINR(subtotal);
        document.getElementById("cart-tax").textContent = formatINR(tax);
        document.getElementById("cart-delivery").textContent = delivery === 0 ? "Free" : formatINR(delivery);
        document.getElementById("cart-total").textContent = formatINR(total);
    }

    // Wire up Add buttons across Home and Menu pages via event delegation.
    document.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-add-to-cart]");
        if (!btn) return;
        addToCart({
            id: btn.dataset.dishId,
            name: btn.dataset.dishName,
            price: Number(btn.dataset.dishPrice),
            isVeg: btn.dataset.dishVeg === "true",
        });
    });

    // Wire up Cart page actions if present.
    const clearBtn = document.getElementById("cart-clear-btn");
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            saveCart([]);
            renderCartPage();
            showToast("Cart cleared");
        });
    }

    const checkoutBtn = document.getElementById("cart-checkout-btn");
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            const successEl = document.getElementById("cart-order-success");
            const orderIdEl = document.getElementById("cart-order-id");
            const orderId = `KK-${Math.floor(2000 + Math.random() * 7999)}`;
            if (orderIdEl) orderIdEl.textContent = orderId;
            if (successEl) successEl.hidden = false;
            saveCart([]);
            renderCartPage();
            showToast(`Demo order ${orderId} placed`);
        });
    }

    // Initial sync on page load.
    updateBadges();
    renderCartPage();
})();
