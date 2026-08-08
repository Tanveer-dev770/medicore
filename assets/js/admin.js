/* ============================================
   MediCart - Admin panel logic
   ============================================ */
"use strict";

const ADMIN_PASSWORD = "admin123";
const AUTH_KEY = "medicart_admin_auth";
const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_TAG = {
  pending: "tag--pending",
  processing: "tag--processing",
  shipped: "tag--shipped",
  delivered: "tag--delivered",
  cancelled: "tag--cancelled",
  available: "tag--available",
  limited: "tag--limited",
  urgent: "tag--urgent"
};

/* ---------------- Toast ---------------- */
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Auth ---------------- */
const loginScreen = document.getElementById("adminLogin");
const adminApp = document.getElementById("adminApp");

function isLoggedIn() {
  try {
    return localStorage.getItem(AUTH_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function checkAuth() {
  if (isLoggedIn()) {
    loginScreen.style.display = "none";
    adminApp.hidden = false;
    return true;
  }
  loginScreen.style.display = "flex";
  adminApp.hidden = true;
  return false;
}

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const value = document.getElementById("loginPassword").value;
  const error = document.getElementById("loginError");
  if (value === ADMIN_PASSWORD) {
    localStorage.setItem(AUTH_KEY, "1");
    error.textContent = "";
    e.target.reset();
    checkAuth();
    showToast("Welcome back, admin!");
    renderAll();
  } else {
    error.textContent = "Incorrect password. Try again.";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem(AUTH_KEY);
  checkAuth();
});

document.getElementById("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("medicart_theme", next);
  } catch (err) {}
});

document.getElementById("viewStoreBtn").addEventListener("click", () => {
  window.location.href = "index.html";
});

/* ---------------- Navigation ---------------- */
const navLinks = document.querySelectorAll(".admin-nav-link");
const pages = document.querySelectorAll(".admin-page");

function showPage(name) {
  navLinks.forEach((l) => l.classList.toggle("active", l.dataset.page === name));
  pages.forEach((p) => (p.hidden = p.dataset.page !== name));
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => showPage(link.dataset.page));
});

/* ---------------- Helpers ---------------- */
function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch (e) {
    return "—";
  }
}

function tagClass(name) {
  return STATUS_TAG[name] || "tag--available";
}

/* ---------------- Dashboard ---------------- */
function renderDashboard() {
  const products = loadProducts();
  const orders = loadOrders();
  const messages = loadMessages();
  const subscribers = loadSubscribers();
  const pending = orders.filter((o) => o.status === "pending").length;
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + (Number(o.subtotal) || 0), 0);

  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statPending").textContent = pending;
  document.getElementById("statMessages").textContent = messages.length;
  document.getElementById("statSubscribers").textContent = subscribers.length;
  document.getElementById("statRevenue").textContent = `${CURRENCY}${revenue.toFixed(2)}`;

  const recent = orders.slice(0, 5);
  const body = document.getElementById("recentOrdersBody");
  if (recent.length === 0) {
    body.innerHTML = '<tr><td colspan="5" class="empty-row">No orders yet.</td></tr>';
    return;
  }
  body.innerHTML = recent
    .map(
      (o) => `
      <tr>
        <td>#${o.id}</td>
        <td>${esc(o.items ? o.items.reduce((s, i) => s + i.qty, 0) : 0)} items</td>
        <td>${esc(o.total)}</td>
        <td><span class="tag ${tagClass(o.status)}">${esc(o.status)}</span></td>
        <td>${formatDate(o.createdAt)}</td>
      </tr>`
    )
    .join("");
}

/* ---------------- Products ---------------- */
const productsBody = document.getElementById("productsBody");
const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");

function renderProducts() {
  const list = loadProducts();
  if (list.length === 0) {
    productsBody.innerHTML = '<tr><td colspan="9" class="empty-row">No products yet. Click "+ Add Product".</td></tr>';
    return;
  }
  productsBody.innerHTML = list
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${esc(p.name)}</td>
        <td>${esc(CATEGORIES.find((c) => c.key === p.category)?.label || p.category)}</td>
        <td>${esc(p.vol)}</td>
        <td>${CURRENCY}${Number(p.price).toFixed(2)}</td>
        <td>${p.oldPrice ? CURRENCY + Number(p.oldPrice).toFixed(2) : "—"}</td>
        <td>${p.rx ? "Yes" : "No"}</td>
        <td>${p.rating}</td>
        <td>
          <div class="btn-row">
            <button class="btn btn-sm btn-outline" data-edit-product="${p.id}">Edit</button>
            <button class="btn btn-sm btn-danger" data-delete-product="${p.id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

const categorySelect = document.getElementById("productCategory");
categorySelect.innerHTML = CATEGORIES.map(
  (c) => `<option value="${c.key}">${esc(c.label)}</option>`
).join("");

function openProductModal(product) {
  document.getElementById("productModalTitle").textContent = product ? "Edit Product" : "Add Product";
  document.getElementById("productId").value = product ? product.id : "";
  document.getElementById("productName").value = product ? product.name : "";
  document.getElementById("productVol").value = product ? product.vol : "";
  document.getElementById("productCategory").value = product ? product.category : CATEGORIES[0].key;
  document.getElementById("productPrice").value = product ? product.price : "";
  document.getElementById("productOldPrice").value = product ? product.oldPrice || "" : "";
  document.getElementById("productEmoji").value = product ? product.emoji : "";
  document.getElementById("productRating").value = product ? product.rating : 4.5;
  document.getElementById("productRx").checked = product ? !!product.rx : false;
  productModal.hidden = false;
  document.getElementById("productName").focus();
}

function closeProductModal() {
  productModal.hidden = true;
  productForm.reset();
}

document.getElementById("addProductBtn").addEventListener("click", () => openProductModal(null));

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", closeProductModal);
});

productModal.addEventListener("click", (e) => {
  if (e.target === productModal) closeProductModal();
});

productsBody.addEventListener("click", (e) => {
  const editBtn = e.target.closest("[data-edit-product]");
  const deleteBtn = e.target.closest("[data-delete-product]");
  if (editBtn) {
    const id = Number(editBtn.dataset.editProduct);
    const product = loadProducts().find((p) => p.id === id);
    if (product) openProductModal(product);
  }
  if (deleteBtn) {
    const id = Number(deleteBtn.dataset.deleteProduct);
    const list = loadProducts();
    const index = list.findIndex((p) => p.id === id);
    if (index !== -1) {
      list.splice(index, 1);
      saveProducts(list);
      renderProducts();
      renderDashboard();
      showToast("Product deleted.");
    }
  }
});

productForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = Number(document.getElementById("productId").value) || 0;
  const data = {
    id: id || Date.now(),
    name: document.getElementById("productName").value.trim(),
    vol: document.getElementById("productVol").value.trim(),
    category: document.getElementById("productCategory").value,
    price: Number(document.getElementById("productPrice").value),
    oldPrice: document.getElementById("productOldPrice").value ? Number(document.getElementById("productOldPrice").value) : null,
    emoji: document.getElementById("productEmoji").value.trim() || "\u{1F48A}",
    rating: Number(document.getElementById("productRating").value),
    rx: document.getElementById("productRx").checked
  };

  const list = loadProducts();
  const index = list.findIndex((p) => p.id === id);
  if (index !== -1) {
    list[index] = data;
    showToast("Product updated.");
  } else {
    list.push(data);
    showToast("Product added.");
  }
  saveProducts(list);
  renderProducts();
  renderDashboard();
  closeProductModal();
});

/* ---------------- Orders ---------------- */
const ordersBody = document.getElementById("ordersBody");

function renderOrders() {
  const orders = loadOrders();
  if (orders.length === 0) {
    ordersBody.innerHTML = '<tr><td colspan="10" class="empty-row">No orders yet.</td></tr>';
    return;
  }
  ordersBody.innerHTML = orders
    .map((o) => {
      const pay = o.payment || {};
      const methodLabel = { bkash: "bKash", nagad: "Nagad", bank: "Bank", cod: "Cash on Delivery" }[pay.method] || "—";
      return `
      <tr>
        <td>#${o.id}</td>
        <td title="${esc((o.items || []).map((i) => `${i.name} x${i.qty}`).join(", "))}">
          ${(o.items || []).reduce((s, i) => s + i.qty, 0)} items
        </td>
        <td>${esc(o.subtotal != null ? CURRENCY + Number(o.subtotal).toFixed(2) : "—")}</td>
        <td>${esc(o.delivery)}</td>
        <td>${esc(o.total)}</td>
        <td>
          <span class="tag">${methodLabel}</span>
          <div class="pay-trx">${pay.method === "cod" ? "Cash on delivery" : "TrxID: " + esc(pay.trx || "—")}</div>
        </td>
        <td>
          ${esc(pay.name || "—")}
          <div class="pay-trx">${esc(pay.phone || "")}</div>
        </td>
        <td>
          <select class="status-select" data-order-status="${o.id}">
            ${ORDER_STATUSES.map(
              (s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${esc(s)}</option>`
            ).join("")}
          </select>
        </td>
        <td>${formatDate(o.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-danger" data-delete-order="${o.id}">Delete</button>
        </td>
      </tr>`;
    })
    .join("");
}

ordersBody.addEventListener("change", (e) => {
  const select = e.target.closest("[data-order-status]");
  if (!select) return;
  const orders = loadOrders();
  const order = orders.find((o) => o.id === Number(select.dataset.orderStatus));
  if (order) {
    order.status = select.value;
    saveOrders(orders);
    renderDashboard();
    showToast(`Order #${order.id} marked as ${select.value}.`);
  }
});

ordersBody.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-delete-order]");
  if (!btn) return;
  const orders = loadOrders();
  const index = orders.findIndex((o) => o.id === Number(btn.dataset.deleteOrder));
  if (index !== -1) {
    orders.splice(index, 1);
    saveOrders(orders);
    renderOrders();
    renderDashboard();
    showToast("Order deleted.");
  }
});

/* ---------------- Blood bank ---------------- */
const bloodBody = document.getElementById("bloodBody");

function renderBlood() {
  const list = loadBlood();
  bloodBody.innerHTML = list
    .map(
      (b) => `
      <tr>
        <td><strong>${esc(b.type)}</strong></td>
        <td>
          <select class="status-select" data-blood-status="${esc(b.type)}">
            ${Object.keys(BLOOD_STATUS_LABEL)
              .map(
                (s) =>
                  `<option value="${s}" ${b.status === s ? "selected" : ""}>${esc(BLOOD_STATUS_LABEL[s])}</option>`
              )
              .join("")}
          </select>
        </td>
        <td>
          <div class="blood-controls">
            <input type="range" min="0" max="100" value="${b.pct}" data-blood-pct="${esc(b.type)}" aria-label="${esc(b.type)} stock level" />
            <span class="pct-num" data-blood-pct-num="${esc(b.type)}">${b.pct}%</span>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

bloodBody.addEventListener("change", (e) => {
  const statusSelect = e.target.closest("[data-blood-status]");
  const pctRange = e.target.closest("[data-blood-pct]");
  const list = loadBlood();
  const changed = {};

  if (statusSelect) {
    const row = list.find((b) => b.type === statusSelect.dataset.bloodStatus);
    if (row) {
      row.status = statusSelect.value;
      changed[row.type] = true;
    }
  }

  if (pctRange) {
    const row = list.find((b) => b.type === pctRange.dataset.bloodPct);
    if (row) {
      row.pct = Number(pctRange.value);
      const num = document.querySelector(`[data-blood-pct-num="${CSS.escape(row.type)}"]`);
      if (num) num.textContent = `${row.pct}%`;
      changed[row.type] = true;
    }
  }

  if (Object.keys(changed).length) {
    saveBlood(list);
    showToast("Blood bank updated.");
  }
});

/* ---------------- Messages ---------------- */
const messagesList = document.getElementById("messagesList");

function renderMessages() {
  const messages = loadMessages();
  if (messages.length === 0) {
    messagesList.innerHTML = '<div class="message-card empty-row">No messages yet.</div>';
    return;
  }
  messagesList.innerHTML = messages
    .map(
      (m) => `
      <div class="message-card">
        <div class="message-head">
          <strong>${esc(m.name)}</strong>
          <a href="mailto:${esc(m.email)}">${esc(m.email)}</a>
        </div>
        <div class="message-meta">${formatDate(m.createdAt)}</div>
        <p class="message-body">${esc(m.message)}</p>
      </div>`
    )
    .join("");
}

/* ---------------- Subscribers ---------------- */
const subscribersBody = document.getElementById("subscribersBody");

function renderSubscribers() {
  const subscribers = loadSubscribers();
  if (subscribers.length === 0) {
    subscribersBody.innerHTML = '<tr><td colspan="3" class="empty-row">No subscribers yet.</td></tr>';
    return;
  }
  subscribersBody.innerHTML = subscribers
    .map(
      (s) => `
      <tr>
        <td>${esc(s.email)}</td>
        <td>${formatDate(s.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-danger" data-delete-subscriber="${esc(s.email)}">Delete</button>
        </td>
      </tr>`
    )
    .join("");
}

subscribersBody.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-delete-subscriber]");
  if (!btn) return;
  const email = btn.dataset.deleteSubscriber;
  const list = loadSubscribers().filter((s) => s.email !== email);
  saveSubscribers(list);
  renderSubscribers();
  renderDashboard();
  showToast("Subscriber removed.");
});

/* ---------------- Render all ---------------- */
function renderAll() {
  renderDashboard();
  renderProducts();
  renderOrders();
  renderBlood();
  renderMessages();
  renderSubscribers();
}

/* ---------------- Init ---------------- */
if (checkAuth()) {
  renderAll();
}
