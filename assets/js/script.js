/* ============================================
   MediCart - Store logic
   ============================================ */
"use strict";

/* ---------------- Product catalog (shared data layer) ---------------- */
let PRODUCTS = loadProducts();

/* ---------------- State ---------------- */
let cart = new Map();
let activeFilter = "all";
let searchTerm = "";

/* ---------------- DOM references ---------------- */
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartBtn = document.getElementById("cartBtn");
const cartBadge = document.getElementById("cartBadge");
const cartDrawer = document.getElementById("cartDrawer");
const cartClose = document.getElementById("cartClose");
const cartBody = document.getElementById("cartBody");
const cartFooter = document.getElementById("cartFooter");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartDelivery = document.getElementById("cartDelivery");
const cartTotal = document.getElementById("cartTotal");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
const checkoutBtn = document.getElementById("checkoutBtn");

/* ---------------- Render products ---------------- */
function getVisibleProducts() {
  return PRODUCTS.filter((p) => {
    const matchFilter = activeFilter === "all" || p.category === activeFilter;
    const matchSearch =
      !searchTerm ||
      p.name.toLowerCase().includes(searchTerm) ||
      p.vol.toLowerCase().includes(searchTerm);
    return matchFilter && matchSearch;
  });
}

function renderProducts() {
  const list = getVisibleProducts();

  if (list.length === 0) {
    productGrid.innerHTML =
      '<p class="no-results">No products found. Try a different search or category.</p>';
    return;
  }

  productGrid.innerHTML = list
    .map((p) => {
      const rxBadge = p.rx ? '<span class="product-badge-prescription">Rx</span>' : "";
      const saleBadge = p.oldPrice ? '<span class="product-sale">-SALE-</span>' : "";
      const oldPriceHtml = p.oldPrice
        ? `<span class="price-old">${CURRENCY}${p.oldPrice.toFixed(2)}</span>`
        : "";
      return `
        <article class="product-card" data-category="${p.category}">
          <div class="product-media">
            ${rxBadge}
            ${saleBadge}
            <span class="product-emoji" aria-hidden="true">${p.emoji}</span>
            <span class="rating">&#9733; ${p.rating} rating</span>
          </div>
          <div class="product-body">
            <h3 class="product-name">${p.name}</h3>
            <p class="product-vol">${p.vol}</p>
            <div class="product-price-row">
              <span class="price">${CURRENCY}${p.price.toFixed(2)}</span>
              ${oldPriceHtml}
            </div>
            <button class="product-add" data-id="${p.id}">Add to Cart</button>
          </div>
        </article>`;
    })
    .join("");
}

/* ---------------- Filter & search ---------------- */
function setActiveCategory(filter) {
  activeFilter = filter;
  document.querySelectorAll(".category-card").forEach((c) => {
    c.classList.toggle("active", c.dataset.filter === filter);
  });
  renderProducts();
}

document.querySelectorAll(".category-card").forEach((card) => {
  card.addEventListener("click", () => setActiveCategory(card.dataset.filter));
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderProducts();
});

/* ---------------- Cart ---------------- */
const CART_KEY = "medicart_cart";

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(Array.from(cart.entries())));
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw) cart = new Map(JSON.parse(raw));
  } catch (e) {
    cart = new Map();
  }
}

function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  cart.set(id, (cart.get(id) || 0) + 1);
  updateCartUI();

  const btn = document.querySelector(`.product-add[data-id="${id}"]`);
  if (btn) {
    const original = btn.textContent;
    btn.textContent = "Added \u2713";
    btn.classList.add("added");
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("added");
    }, 1200);
  }
  showToast(`${product.name} added to cart`);
}

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, next);
  }
  updateCartUI();
}

function removeFromCart(id) {
  cart.delete(id);
  updateCartUI();
}

function cartCount() {
  let total = 0;
  cart.forEach((q) => (total += q));
  return total;
}

function cartSubtotalValue() {
  let total = 0;
  cart.forEach((q, id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) total += product.price * q;
  });
  return total;
}

function updateCartUI() {
  const count = cartCount();
  cartBadge.textContent = count;
  cartBadge.classList.toggle("show", count > 0);

  const items = [];
  cart.forEach((qty, id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) items.push({ product, qty });
  });

  if (items.length === 0) {
    cartBody.innerHTML = '<p class="cart-empty">Your cart is empty. Start shopping!</p>';
    cartFooter.style.display = "none";
  } else {
    cartFooter.style.display = "block";
    cartBody.innerHTML = items
      .map(
        ({ product, qty }) => `
          <div class="cart-item">
            <span class="cart-item-emoji" aria-hidden="true">${product.emoji}</span>
            <div class="cart-item-info">
              <div class="cart-item-name">${product.name}</div>
              <div class="cart-item-price">${CURRENCY}${product.price.toFixed(2)} each</div>
            </div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-action="minus" data-id="${product.id}">&minus;</button>
              <span class="qty-num">${qty}</span>
              <button class="qty-btn" data-action="plus" data-id="${product.id}">+</button>
              <button class="cart-item-remove" data-action="remove" data-id="${product.id}" aria-label="Remove">&#128465;</button>
            </div>
          </div>`
      )
      .join("");
  }

  const subtotal = cartSubtotalValue();
  cartSubtotal.textContent = `${CURRENCY}${subtotal.toFixed(2)}`;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  cartDelivery.textContent = subtotal === 0 ? `${CURRENCY}0.00` : delivery === 0 ? "FREE" : `${CURRENCY}${delivery.toFixed(2)}`;
  cartTotal.textContent = `${CURRENCY}${(subtotal + delivery).toFixed(2)}`;
  saveCart();
}

/* ---------------- Cart drawer ---------------- */
function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

cartBody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "plus") changeQty(id, 1);
  if (btn.dataset.action === "minus") changeQty(id, -1);
  if (btn.dataset.action === "remove") removeFromCart(id);
});

productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".product-add");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

checkoutBtn.addEventListener("click", () => {
  const count = cartCount();
  if (count === 0) {
    showToast("Your cart is empty.");
    return;
  }
  openCheckout();
});

/* ---------------- Checkout & payment methods ---------------- */
const checkoutModal = document.getElementById("checkoutModal");
const checkoutClose = document.getElementById("checkoutClose");
const checkoutSummary = document.getElementById("checkoutSummary");
const paymentDetails = document.getElementById("paymentDetails");
const placeOrderBtn = document.getElementById("placeOrderBtn");

const PAYMENT_METHODS = {
  bkash: {
    label: "bKash",
    number: "01712 345 678",
    note: "Send money to the bKash number above, then enter the Sender (TrxID) below.",
    placeholder: "bKash TrxID (e.g. 9JK4K2L3M5)"
  },
  nagad: {
    label: "Nagad",
    number: "01912 345 678",
    note: "Send money to the Nagad number above, then enter the TrxID below.",
    placeholder: "Nagad TrxID (e.g. NRB3A1C2D7)"
  },
  bank: {
    label: "Bank Transfer",
    number: "AC-101-0781452",
    note: "Transfer to the account below, then enter your transaction reference.",
    placeholder: "Transaction reference / name"
  },
  cod: {
    label: "Cash on Delivery",
    note: "Pay in cash when your order arrives at your doorstep. No advance payment required.",
    cod: true
  }
};

function paymentHtml(method) {
  const m = PAYMENT_METHODS[method];
  const amount = cartTotal.textContent;
  const accountHtml =
    method === "cod"
      ? `<div class="payment-account"><span>Pay when you receive</span><strong>Cash</strong></div>`
      : `<div class="payment-account">
          <span>${method === "bank" ? "Account no." : "Send money to"}</span>
          <strong>${m.number}</strong>
        </div>`;
  const trxInput = m.cod
    ? ""
    : `<input type="text" id="paymentTrx" placeholder="${m.placeholder}" aria-label="${m.label} transaction ID" required />`;
  return `
    <p class="payment-amount">Pay <strong>${amount}</strong> via ${m.label}</p>
    <p class="payment-note">${m.note}</p>
    ${accountHtml}
    ${trxInput}
  `;
}

function renderPaymentDetails() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked');
  paymentDetails.innerHTML = paymentHtml(selected ? selected.value : "bkash");
}

function openCheckout() {
  const items = [];
  cart.forEach((qty, id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) items.push({ name: product.name, qty, price: product.price });
  });
  checkoutSummary.innerHTML = items
    .map(
      (i) => `
      <div class="checkout-row">
        <span>${i.name} x${i.qty}</span>
        <strong>${CURRENCY}${(i.price * i.qty).toFixed(2)}</strong>
      </div>`
    )
    .join("") +
    `
    <div class="checkout-row"><span>Delivery</span><strong>${cartDelivery.textContent}</strong></div>
    <div class="checkout-row checkout-row--final"><span>Total</span><strong>${cartTotal.textContent}</strong></div>`;

  renderPaymentDetails();
  checkoutModal.classList.add("open");
  overlay.classList.add("show");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCheckout() {
  checkoutModal.classList.remove("open");
  overlay.classList.remove("show");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

checkoutClose.addEventListener("click", closeCheckout);
overlay.addEventListener("click", () => {
  if (checkoutModal.classList.contains("open")) closeCheckout();
  else closeCart();
});

document.getElementById("paymentRail").addEventListener("change", () => {
  renderPaymentDetails();
});

placeOrderBtn.addEventListener("click", () => {
  const name = document.getElementById("checkoutName").value.trim();
  const phone = document.getElementById("checkoutPhone").value.trim();
  const method = document.querySelector('input[name="paymentMethod"]:checked').value;
  const isCod = method === "cod";
  const trx = isCod ? "" : document.getElementById("paymentTrx").value.trim();
  if (!name || !phone) {
    showToast("Please fill in your name and phone number.");
    return;
  }
  if (!isCod && !trx) {
    showToast("Please enter the transaction ID.");
    return;
  }
  const total = cartTotal.textContent;
  const orders = loadOrders();
  const items = [];
  cart.forEach((qty, id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) items.push({ id: product.id, name: product.name, qty, price: product.price });
  });
  orders.unshift({
    id: Date.now(),
    items,
    subtotal: cartSubtotalValue(),
    delivery: cartDelivery.textContent,
    total,
    status: "pending",
    payment: {
      method,
      trx,
      name,
      phone
    },
    createdAt: new Date().toISOString()
  });
  saveOrders(orders);
  showToast(
    isCod
      ? `Order placed with Cash on Delivery! Total: ${total}. Please keep ${total} cash ready on delivery.`
      : `Order placed via ${PAYMENT_METHODS[method].label}! Total: ${total}. We'll confirm once payment is verified.`
  );
  cart.clear();
  updateCartUI();
  closeCheckout();
  closeCart();
});

/* ---------------- Blood bank ---------------- */
let BLOOD_TYPES = loadBlood();

function renderBloodBank() {
  const grid = document.getElementById("bloodGrid");
  if (!grid) return;
  BLOOD_TYPES = loadBlood();
  grid.innerHTML = BLOOD_TYPES.map(
    (b) => `
      <div class="blood-card" data-status="${b.status}">
        <span class="blood-type">${b.type}</span>
        <span class="blood-status" data-status="${b.status}">${BLOOD_STATUS_LABEL[b.status]}</span>
        <div class="blood-bar"><span style="width:${b.pct}%"></span></div>
      </div>`
  ).join("");
}

document.getElementById("bloodForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("bloodType").value;
  const purpose = document.getElementById("bloodPurpose").value;
  showToast(
    purpose === "donate"
      ? `Thank you for volunteering to donate ${type} blood! Our coordinator will contact you.`
      : `Request received for ${type} blood. Our coordinator will contact you shortly.`
  );
  e.target.reset();
});

/* ---------------- Toast ---------------- */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Mobile menu ---------------- */
hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
  });
});

/* ---------------- Navbar scroll effect + scrollspy ---------------- */
const sectionIds = ["home", "categories", "products", "about", "bloodbank", "contact"];

function updateActiveNav() {
  const scrollPos = window.scrollY + 140;
  let current = sectionIds[0];
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= scrollPos) current = id;
  });
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
}

window.addEventListener("scroll", () => {
  const navbar = document.getElementById("navbar");
  navbar.style.boxShadow = window.scrollY > 10 ? "var(--shadow-md)" : "none";
  updateActiveNav();
});

/* ---------------- Theme toggle ---------------- */
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("medicart_theme", theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

/* ---------------- Counters animation ---------------- */
function animateCounters() {
  document.querySelectorAll(".stat-num").forEach((el) => {
    const target = Number(el.dataset.count);
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(progress * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

const heroObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounters();
        heroObserver.disconnect();
      }
    });
  },
  { threshold: 0.4 }
);
const heroSection = document.querySelector(".hero");
if (heroSection) heroObserver.observe(heroSection);

/* ---------------- Category counts ---------------- */
function setCategoryCounts() {
  document.querySelectorAll(".category-count").forEach((el) => {
    const filter = el.dataset.countFor;
    const count = PRODUCTS.filter((p) => filter === "all" || p.category === filter).length;
    el.textContent = count;
  });
}

/* ---------------- Forms ---------------- */
document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input[type=email]");
  const email = input.value.trim();
  const msg = document.getElementById("newsletterMsg");
  const subs = loadSubscribers();
  if (!subs.some((s) => s.email === email)) {
    subs.unshift({ email, createdAt: new Date().toISOString() });
    saveSubscribers(subs);
  }
  msg.textContent = "Thank you for subscribing! Your first deal is on its way.";
  msg.classList.add("ok");
  e.target.reset();
  setTimeout(() => {
    msg.textContent = "";
    msg.classList.remove("ok");
  }, 4000);
});

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const [name, email, message] = [
    e.target.querySelector("input[type=text]").value.trim(),
    e.target.querySelector("input[type=email]").value.trim(),
    e.target.querySelector("textarea").value.trim()
  ];
  const messages = loadMessages();
  messages.unshift({ name, email, message, createdAt: new Date().toISOString() });
  saveMessages(messages);
  showToast("Message sent! We'll get back to you shortly.");
  e.target.reset();
});

/* ---------------- Year ---------------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------------- Live data sync (admin edits) ---------------- */
window.addEventListener("medicart:products-changed", () => {
  PRODUCTS = loadProducts();
  setCategoryCounts();
  renderProducts();
  updateCartUI();
});

window.addEventListener("medicart:blood-changed", () => {
  renderBloodBank();
});

/* ---------------- Init ---------------- */
loadCart();
setCategoryCounts();
updateCartUI();
renderProducts();
renderBloodBank();
updateActiveNav();