/* ============================================
   MediCart - Store logic
   ============================================ */
"use strict";

/* ---------------- Product catalog ---------------- */
const PRODUCTS = [
  { id: 1, name: "Vitamin C 1000mg", vol: "60 Tablets", price: 12.99, oldPrice: 16.99, emoji: "\u{1F33F}", category: "vitamins", rx: false, rating: 4.8 },
  { id: 2, name: "Vitamin D3 + K2", vol: "90 Softgels", price: 15.49, oldPrice: null, emoji: "\u2600\uFE0F", category: "vitamins", rx: false, rating: 4.7 },
  { id: 3, name: "Omega-3 Fish Oil", vol: "1000mg x 120", price: 18.99, oldPrice: 24.99, emoji: "\u{1F41F}", category: "vitamins", rx: false, rating: 4.9 },
  { id: 4, name: "Multivitamin Gummies", vol: "150 Gummies", price: 14.49, oldPrice: null, emoji: "\u{1F34E}", category: "vitamins", rx: false, rating: 4.6 },
  { id: 5, name: "Ibuprofen 200mg", vol: "100 Tablets", price: 8.99, oldPrice: 11.99, emoji: "\u26A0\uFE0F", category: "pain", rx: false, rating: 4.7 },
  { id: 6, name: "Paracetamol 500mg", vol: "50 Tablets", price: 5.49, oldPrice: null, emoji: "\u{1F4AA}", category: "pain", rx: false, rating: 4.5 },
  { id: 7, name: "Aspirin 325mg", vol: "100 Tablets", price: 6.99, oldPrice: 9.49, emoji: "\u{1F9A9}", category: "pain", rx: false, rating: 4.4 },
  { id: 8, name: "Topical Pain Relief Gel", vol: "100g Tube", price: 11.99, oldPrice: null, emoji: "\u{1F9F6}", category: "pain", rx: true, rating: 4.6 },
  { id: 9, name: "First Aid Kit", vol: "25 Pieces", price: 22.99, oldPrice: 29.99, emoji: "\u{1F48A}", category: "firstaid", rx: false, rating: 4.8 },
  { id: 10, name: "Antiseptic Spray", vol: "200ml", price: 7.49, oldPrice: null, emoji: "\u{1F9A6}", category: "firstaid", rx: false, rating: 4.5 },
  { id: 11, name: "Digital Thermometer", vol: "1 Unit", price: 13.99, oldPrice: 17.99, emoji: "\u{1F321}\uFE0F", category: "firstaid", rx: false, rating: 4.7 },
  { id: 12, name: "Bandage Roll Pack", vol: "3 Rolls", price: 4.99, oldPrice: null, emoji: "\u{1F9A9}", category: "firstaid", rx: false, rating: 4.3 },
  { id: 13, name: "Hand Sanitizer", vol: "500ml", price: 6.49, oldPrice: 8.99, emoji: "\u{1F6C5}", category: "personal", rx: false, rating: 4.6 },
  { id: 14, name: "SPF 50 Sunscreen", vol: "100ml", price: 16.99, oldPrice: 21.99, emoji: "\u{1F315}", category: "personal", rx: false, rating: 4.8 },
  { id: 15, name: "Moisturizing Lotion", vol: "400ml", price: 12.49, oldPrice: null, emoji: "\u{1F380}", category: "personal", rx: false, rating: 4.5 },
  { id: 16, name: "Thermal Water Spray", vol: "150ml", price: 9.99, oldPrice: 13.49, emoji: "\u{1F4A7}", category: "personal", rx: false, rating: 4.4 },
  { id: 17, name: "Children's Syrup", vol: "100ml", price: 8.49, oldPrice: null, emoji: "\u{1F37C}", category: "baby", rx: false, rating: 4.7 },
  { id: 18, name: "Baby Vitamin Drops", vol: "30ml", price: 10.99, oldPrice: 14.99, emoji: "\u{1F476}", category: "baby", rx: false, rating: 4.6 },
  { id: 19, name: "Pediatric Syringe", vol: "1 Unit", price: 3.99, oldPrice: null, emoji: "\u{1F9EC}", category: "baby", rx: false, rating: 4.2 },
  { id: 20, name: "Baby Calming Lotion", vol: "200ml", price: 11.49, oldPrice: 15.99, emoji: "\u{1F9A8}", category: "baby", rx: false, rating: 4.5 }
];

const CURRENCY = "\u09F3";
const FREE_DELIVERY_THRESHOLD = 25;
const DELIVERY_FEE = 4.99;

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
  const total = cartTotal.textContent;
  showToast(`Order placed! Total: ${total}. Thank you for shopping with MediCart.`);
  cart.clear();
  updateCartUI();
  closeCart();
});

/* ---------------- Blood bank ---------------- */
const BLOOD_TYPES = [
  { type: "A+", status: "available", pct: 76 },
  { type: "A-", status: "limited", pct: 42 },
  { type: "B+", status: "available", pct: 68 },
  { type: "B-", status: "limited", pct: 35 },
  { type: "AB+", status: "available", pct: 72 },
  { type: "AB-", status: "urgent", pct: 18 },
  { type: "O+", status: "available", pct: 81 },
  { type: "O-", status: "urgent", pct: 12 }
];

const BLOOD_STATUS_LABEL = {
  available: "Available",
  limited: "Low Stock",
  urgent: "Urgently Needed"
};

function renderBloodBank() {
  const grid = document.getElementById("bloodGrid");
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
  const msg = document.getElementById("newsletterMsg");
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
  showToast("Message sent! We'll get back to you shortly.");
  e.target.reset();
});

/* ---------------- Year ---------------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------------- Init ---------------- */
loadCart();
setCategoryCounts();
updateCartUI();
renderProducts();
renderBloodBank();
updateActiveNav();