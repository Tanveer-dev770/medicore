/* ============================================
   MediCart - Shared data layer (localStorage)
   Used by both the storefront (script.js) and
   the admin panel (admin.js).
   ============================================ */
"use strict";

const CURRENCY = "\u09F3";
const FREE_DELIVERY_THRESHOLD = 25;
const DELIVERY_FEE = 4.99;

const DEFAULT_PRODUCTS = [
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

const DEFAULT_BLOOD_TYPES = [
  { type: "A+", status: "available", pct: 76 },
  { type: "A-", status: "limited", pct: 42 },
  { type: "B+", status: "available", pct: 68 },
  { type: "B-", status: "limited", pct: 35 },
  { type: "AB+", status: "available", pct: 72 },
  { type: "AB-", status: "urgent", pct: 18 },
  { type: "O+", status: "available", pct: 81 },
  { type: "O-", status: "urgent", pct: 12 }
];

const CATEGORIES = [
  { key: "vitamins", label: "Vitamins & Supplements" },
  { key: "pain", label: "Pain Relief" },
  { key: "firstaid", label: "First Aid" },
  { key: "personal", label: "Personal Care" },
  { key: "baby", label: "Baby & Child Care" }
];

const BLOOD_STATUS_LABEL = {
  available: "Available",
  limited: "Low Stock",
  urgent: "Urgently Needed"
};

const KEYS = {
  products: "medicart_products",
  blood: "medicart_blood",
  orders: "medicart_orders",
  messages: "medicart_messages",
  subscribers: "medicart_subscribers"
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function emit(name) {
  window.dispatchEvent(new CustomEvent(name));
}

/* ---------------- Products ---------------- */
function loadProducts() {
  const list = readStorage(KEYS.products, null);
  if (list === null) return DEFAULT_PRODUCTS.slice();
  return Array.isArray(list) ? list : DEFAULT_PRODUCTS.slice();
}

function saveProducts(list) {
  writeStorage(KEYS.products, list);
  emit("medicart:products-changed");
}

/* ---------------- Blood bank ---------------- */
function loadBlood() {
  const list = readStorage(KEYS.blood, null);
  if (list === null) return DEFAULT_BLOOD_TYPES.slice();
  return Array.isArray(list) ? list : DEFAULT_BLOOD_TYPES.slice();
}

function saveBlood(list) {
  writeStorage(KEYS.blood, list);
  emit("medicart:blood-changed");
}

/* ---------------- Orders ---------------- */
function loadOrders() {
  const list = readStorage(KEYS.orders, null);
  return Array.isArray(list) ? list : [];
}

function saveOrders(list) {
  writeStorage(KEYS.orders, list);
}

/* ---------------- Messages ---------------- */
function loadMessages() {
  const list = readStorage(KEYS.messages, null);
  return Array.isArray(list) ? list : [];
}

function saveMessages(list) {
  writeStorage(KEYS.messages, list);
}

/* ---------------- Subscribers ---------------- */
function loadSubscribers() {
  const list = readStorage(KEYS.subscribers, null);
  return Array.isArray(list) ? list : [];
}

function saveSubscribers(list) {
  writeStorage(KEYS.subscribers, list);
}
