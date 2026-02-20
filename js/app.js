/* ═══════════════════════════════════════════════
   app.js — Unique Luxury Products
   Frontend logic: products, cart, auth, payment
═══════════════════════════════════════════════ */

'use strict';

// ── CONFIG ──
const CONFIG = {
  // 🔥 Firebase — paste your project values here
  firebase_config: {
    apiKey:            "YOUR_FIREBASE_API_KEY",
    authDomain:        "your-project.firebaseapp.com",
    projectId:         "your-project-id",
    storageBucket:     "your-project.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId:             "YOUR_APP_ID"
  },
  // 💳 Payment — generic bank-transfer / manual gateway placeholder
  payment_provider: 'generic',          // swap to 'paystack' | 'flutterwave' | 'stripe' later
  payment_gateway_url: '',              // set your gateway POST endpoint here when ready
  currency: '₦',
  currency_code: 'NGN',
  store_name: 'Unique Luxury Products',
  free_shipping_threshold: 50000        // ₦50,000
};

// ── PRODUCT DATABASE ──
// In production, fetch from Firebase Firestore or your API
let PRODUCTS = JSON.parse(localStorage.getItem('ulp_products') || 'null') || [
  {
    id: 1, name: 'Velvet Noir Gown', sub: 'Evening · Floor-length',
    category: 'evening new', price: 485000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80',
    sizes: ['XS','S','M','L'], outSizes: ['XL'],
    colors: [{hex:'#1a1410',name:'Noir'},{hex:'#4a2c3a',name:'Bordeaux'},{hex:'#2a3a4a',name:'Midnight'}],
    rating: 5, reviews: 42, available: true, badge: 'new'
  },
  {
    id: 2, name: 'Ivory Silk Slip', sub: 'Midi · Bias-cut',
    category: 'midi new', price: 310000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80',
    sizes: ['XS','S','M','XL'], outSizes: ['L'],
    colors: [{hex:'#f5f0e0',name:'Ivory'},{hex:'#d4a88a',name:'Nude'},{hex:'#c8b4b4',name:'Blush'}],
    rating: 4, reviews: 28, available: true, badge: 'new'
  },
  {
    id: 3, name: 'Cobalt Wrap Maxi', sub: 'Maxi · Wrap silhouette',
    category: 'maxi sale', price: 228000, oldPrice: 380000,
    img: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80',
    sizes: ['S','M','L','XL'], outSizes: [],
    colors: [{hex:'#1a4a8a',name:'Cobalt'},{hex:'#2a6a5a',name:'Emerald'}],
    rating: 5, reviews: 61, available: true, badge: 'sale'
  },
  {
    id: 4, name: 'Linen Column Dress', sub: 'Midi · Relaxed fit',
    category: 'midi', price: 245000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600&q=80',
    sizes: ['XS','S','M','L','XL'], outSizes: [],
    colors: [{hex:'#e8dfc8',name:'Sand'},{hex:'#a8b8a0',name:'Sage'},{hex:'#c8c0b8',name:'Stone'},{hex:'#3a3028',name:'Espresso'}],
    rating: 4, reviews: 19, available: true, badge: null
  },
  {
    id: 5, name: 'Sequin Slip Dress', sub: 'Mini · Party',
    category: 'evening', price: 395000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1566479179817-4f1e0d2b9b6b?w=600&q=80',
    sizes: ['XS','S','L'], outSizes: ['M'],
    colors: [{hex:'#c8b870',name:'Gold'},{hex:'#707880',name:'Silver'},{hex:'#3a2848',name:'Violet'}],
    rating: 5, reviews: 87, available: true, badge: null
  },
  {
    id: 6, name: 'Floral Chiffon Maxi', sub: 'Maxi · Romantic',
    category: 'maxi new', price: 335000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=600&q=80',
    sizes: ['XS','S','M','L','XL'], outSizes: [],
    colors: [{hex:'#e8c0b0',name:'Peach Floral'},{hex:'#c0d0c8',name:'Sage Floral'}],
    rating: 4, reviews: 33, available: true, badge: 'new'
  },
  {
    id: 7, name: 'Terracotta Pleated Midi', sub: 'Midi · A-line',
    category: 'midi sale', price: 174000, oldPrice: 290000,
    img: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80',
    sizes: ['S','M','L'], outSizes: ['XS'],
    colors: [{hex:'#b86040',name:'Terracotta'},{hex:'#a87850',name:'Sienna'}],
    rating: 4, reviews: 22, available: true, badge: 'sale'
  },
  {
    id: 8, name: 'Emerald Satin Gown', sub: 'Evening · Column',
    category: 'evening', price: 560000, oldPrice: null,
    img: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=600&q=80',
    sizes: ['XS','S','M','XL'], outSizes: ['L'],
    colors: [{hex:'#2a6040',name:'Emerald'},{hex:'#4a2848',name:'Aubergine'},{hex:'#1a2840',name:'Navy'}],
    rating: 5, reviews: 54, available: true, badge: null
  },
  {
    id: 9, name: 'Blush Ruffle Dress', sub: 'Midi · Feminine',
    category: 'midi sale', price: 159000, oldPrice: 265000,
    img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80',
    sizes: ['XS','S','M','L','XL'], outSizes: [],
    colors: [{hex:'#f0c8c0',name:'Blush'},{hex:'#f8e8d0',name:'Champagne'}],
    rating: 4, reviews: 15, available: true, badge: 'sale'
  }
];

// ── NAIRA FORMATTER ──
function fmt(amount) {
  return CONFIG.currency + amount.toLocaleString('en-NG');
}
let cart = JSON.parse(localStorage.getItem('ulp_cart') || '[]');
let users = JSON.parse(localStorage.getItem('ulp_users') || '[]');
let orders = JSON.parse(localStorage.getItem('ulp_orders') || '[]');
let currentUser = JSON.parse(localStorage.getItem('ulp_current_user') || 'null');
let currentFilter = 'all';

// ── SAVE TO STORAGE ──
function persist() {
  localStorage.setItem('ulp_cart', JSON.stringify(cart));
  localStorage.setItem('ulp_users', JSON.stringify(users));
  localStorage.setItem('ulp_orders', JSON.stringify(orders));
  localStorage.setItem('ulp_products', JSON.stringify(PRODUCTS));
  if (currentUser) localStorage.setItem('ulp_current_user', JSON.stringify(currentUser));
}

// ── RENDER PRODUCTS ──
function renderProducts(filter) {
  currentFilter = filter || currentFilter;
  const grid = document.getElementById('grid');
  const filtered = PRODUCTS.filter(p => {
    if (!p.available) return false;
    if (currentFilter === 'all') return true;
    return p.category.includes(currentFilter);
  });

  document.getElementById('product-count').textContent = filtered.length + ' style' + (filtered.length !== 1 ? 's' : '');

  grid.innerHTML = filtered.map((p, i) => `
    <div class="card" data-id="${p.id}" style="animation-delay:${i*0.05}s">
      <div class="img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy"/>
        ${p.badge === 'new' ? '<span class="badge badge-new">New</span>' : ''}
        ${p.badge === 'sale' ? '<span class="badge badge-sale">Sale</span>' : ''}
        ${!p.available ? '<span class="badge badge-out">Sold Out</span>' : ''}
        <button class="wishlist-btn" onclick="toggleWish(event,${p.id})" id="wish-${p.id}">♡</button>
        <button class="quick-add" onclick="addToCart(event,${p.id})">+ Add to Bag</button>
      </div>
      <div class="card-body">
        <div class="card-name">${p.name}</div>
        <div class="card-sub">${p.sub}</div>
        <div class="card-meta">
          <div>
            ${p.oldPrice ? `<span class="price-old">${fmt(p.oldPrice)}</span>` : ''}
            <span class="price ${p.oldPrice ? 'price-sale' : ''}">${fmt(p.price)}</span>
          </div>
          <div>
            <span class="stars">${'★'.repeat(p.rating)}${'☆'.repeat(5-p.rating)}</span>
            <span class="review-count">(${p.reviews})</span>
          </div>
        </div>
        <div class="sizes">
          ${p.sizes.map(s => `<span class="sz">${s}</span>`).join('')}
          ${p.outSizes.map(s => `<span class="sz out">${s}</span>`).join('')}
        </div>
        <div class="colors">
          ${p.colors.map(c => `<div class="color-dot" style="background:${c.hex}" title="${c.name}"></div>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

// ── FILTER ──
function filterTag(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    document.querySelectorAll('.tag').forEach(t => {
      if (t.textContent.toLowerCase().includes(cat === 'all' ? 'all' : cat)) t.classList.add('active');
    });
  }
  renderProducts(cat);
}

// ── CART LOGIC ──
function addToCart(e, id) {
  e.stopPropagation();
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, name: product.name, sub: product.sub, price: product.price, img: product.img, qty: 1 });
  persist();
  updateCartUI();
  showToast('Added to bag ✓');
  const btn = e.target;
  btn.textContent = 'Added ✓';
  setTimeout(() => btn.textContent = '+ Add to Bag', 1800);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  persist();
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const countEl = document.getElementById('cart-count');
  countEl.textContent = total;
  countEl.style.display = total > 0 ? 'flex' : 'none';
  renderCartItems();
}

function renderCartItems() {
  const el = document.getElementById('cart-items');
  if (!cart.length) { el.innerHTML = '<div class="cart-empty">Your bag is empty</div>'; return; }
  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}"/>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-sub">${item.sub} · Qty: ${item.qty}</div>
        <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cart-total').textContent = fmt(total);
  document.getElementById('pay-total').textContent = fmt(total);
}

function openCart() {
  document.getElementById('cart-modal').classList.add('open');
  renderCartItems();
}
function closeCart() { document.getElementById('cart-modal').classList.remove('open'); }

// ── PAYMENT ──
function openPayModal() {
  if (!cart.length) { showToast('Your bag is empty'); return; }
  closeCart();

  // Populate order summary lines
  const lines = document.getElementById('pay-order-lines');
  if (lines) {
    lines.innerHTML = cart.map(i =>
      `<div style="display:flex;justify-content:space-between;padding:0.2rem 0">
        <span>${i.name} ×${i.qty}</span>
        <span style="color:var(--gold)">${fmt(i.price * i.qty)}</span>
      </div>`
    ).join('');
  }
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const t1 = document.getElementById('pay-total');
  const t2 = document.getElementById('pay-total-btn');
  if (t1) t1.textContent = fmt(total);
  if (t2) t2.textContent = fmt(total);

  document.getElementById('pay-modal').classList.add('open');
}
function closePayModal() { document.getElementById('pay-modal').classList.remove('open'); }

function fmtCard(el) {
  let v = el.value.replace(/\D/g,'').substring(0,16);
  el.value = v.replace(/(.{4})/g,'$1 ').trim();
}
function fmtExp(el) {
  let v = el.value.replace(/\D/g,'').substring(0,4);
  if (v.length >= 2) v = v.substring(0,2) + ' / ' + v.substring(2);
  el.value = v;
}

function togglePayMethod(val) {
  ['transfer','card','ussd'].forEach(m => {
    const el = document.getElementById('method-' + m);
    if (el) el.style.display = m === val ? '' : 'none';
  });
}

function processPayment() {
  const name    = document.getElementById('pay-name').value.trim();
  const email   = document.getElementById('pay-email').value.trim();
  const phone   = document.getElementById('pay-phone')?.value.trim() || '';
  const address = document.getElementById('pay-address').value.trim();
  const method  = document.getElementById('pay-method')?.value || 'transfer';

  if (!name || !email || !address) { showToast('Please fill in all required fields'); return; }
  if (!/\S+@\S+\.\S+/.test(email)) { showToast('Please enter a valid email'); return; }

  if (method === 'card') {
    const card = document.getElementById('pay-card')?.value.replace(/\s/g,'') || '';
    const exp  = document.getElementById('pay-exp')?.value || '';
    const cvv  = document.getElementById('pay-cvv')?.value || '';
    if (card.length < 16 || !exp || cvv.length < 3) { showToast('Please complete card details'); return; }
  }

  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);

  const order = {
    id: 'ORD-' + Date.now(),
    customer: { name, email, phone, address },
    items: [...cart],
    total,
    date: new Date().toISOString(),
    status: method === 'transfer' ? 'pending' : 'confirmed',
    payment: { method, currency: CONFIG.currency_code }
  };
  orders.push(order);

  if (currentUser) {
    const user = users.find(u => u.email === currentUser.email);
    if (user) { user.orders = user.orders || []; user.orders.push(order.id); }
  }

  cart = [];
  persist();
  updateCartUI();
  closePayModal();
  document.getElementById('success-overlay').classList.add('show');
}

function dismissSuccess() {
  document.getElementById('success-overlay').classList.remove('show');
}

// ── AUTH ──
function openAuth() { document.getElementById('auth-modal').classList.add('open'); }
function closeAuth() { document.getElementById('auth-modal').classList.remove('open'); }

function switchTab(tab, btn) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('auth-login').style.display = tab === 'login' ? '' : 'none';
  document.getElementById('auth-register').style.display = tab === 'register' ? '' : 'none';
}

function loginUser() {
  const email = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-pw').value;
  if (!email || !pw) { showToast('Please fill in all fields'); return; }
  const user = users.find(u => u.email === email && u.password === hashPw(pw));
  if (!user) { showToast('Invalid email or password'); return; }
  currentUser = { name: user.name, email: user.email };
  persist();
  closeAuth();
  updateAuthBtn();
  showToast(`Welcome back, ${user.name}! ✓`);
}

function registerUser() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pw = document.getElementById('reg-pw').value;
  if (!name || !email || !pw) { showToast('Please fill in all fields'); return; }
  if (!/\S+@\S+\.\S+/.test(email)) { showToast('Invalid email'); return; }
  if (pw.length < 6) { showToast('Password must be at least 6 characters'); return; }
  if (users.find(u => u.email === email)) { showToast('Email already registered'); return; }

  const newUser = {
    id: 'USR-' + Date.now(),
    name, email,
    password: hashPw(pw),
    joinedAt: new Date().toISOString(),
    orders: [],
    wishlist: []
  };
  users.push(newUser);
  currentUser = { name, email };
  persist();
  closeAuth();
  updateAuthBtn();
  showToast(`Welcome, ${name}! Account created ✓`);
}

// Simple hash (replace with bcrypt on real backend)
function hashPw(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = Math.imul(31, h) + pw.charCodeAt(i) | 0;
  return h.toString(36);
}

function updateAuthBtn() {
  const btn = document.getElementById('auth-btn');
  if (currentUser) {
    btn.textContent = currentUser.name.split(' ')[0];
    btn.onclick = () => {
      if (confirm('Sign out?')) {
        currentUser = null;
        localStorage.removeItem('ulp_current_user');
        updateAuthBtn();
        showToast('Signed out');
      }
    };
  } else {
    btn.textContent = 'Account';
    btn.onclick = openAuth;
  }
}

// ── WISHLIST ──
function toggleWish(e, id) {
  e.stopPropagation();
  const btn = document.getElementById('wish-' + id);
  const liked = btn.classList.toggle('liked');
  btn.textContent = liked ? '♥' : '♡';
  showToast(liked ? 'Added to wishlist ♥' : 'Removed from wishlist');
}

// ── DRAWER ──
function openDrawer() {
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawer-overlay').classList.add('show');
  document.getElementById('hamburger').classList.add('open');
}
function closeDrawer() {
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawer-overlay').classList.remove('show');
  document.getElementById('hamburger').classList.remove('open');
}

// ── TOAST ──
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  renderProducts('all');
  updateCartUI();
  updateAuthBtn();
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('drawer').classList.contains('open') ? closeDrawer() : openDrawer();
  });
  document.getElementById('cart-btn').addEventListener('click', openCart);
  if (!document.getElementById('auth-btn').onclick) {
    document.getElementById('auth-btn').addEventListener('click', openAuth);
  }

  window.togglePayMethod = togglePayMethod;
  window.filterTag = filterTag;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;
  window.toggleWish = toggleWish;
  window.openCart = openCart;
  window.closeCart = closeCart;
  window.openPayModal = openPayModal;
  window.closePayModal = closePayModal;
  window.processPayment = processPayment;
  window.dismissSuccess = dismissSuccess;
  window.openAuth = openAuth;
  window.closeAuth = closeAuth;
  window.loginUser = loginUser;
  window.registerUser = registerUser;
  window.switchTab = switchTab;
  window.fmtCard = fmtCard;
  window.fmtExp = fmtExp;
  window.closeDrawer = closeDrawer;
});
