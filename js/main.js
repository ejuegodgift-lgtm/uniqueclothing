/* ═══════════════════════════════════════════════
   main.js — Admin Panel Logic
   Unique Luxury Products · NGN Currency
═══════════════════════════════════════════════ */
'use strict';

// ── ADMIN CREDENTIALS ── Change these!
const ADMIN_CREDENTIALS = { username: 'admin', password: 'admin123' };

// ── CURRENCY ──
const C = '₦';
function fmt(n) { return C + Number(n).toLocaleString('en-NG'); }

// ── DATA FROM SHARED LOCALSTORAGE ──
let PRODUCTS = JSON.parse(localStorage.getItem('ulp_products') || '[]');
let orders   = JSON.parse(localStorage.getItem('ulp_orders')   || '[]');
let users    = JSON.parse(localStorage.getItem('ulp_users')    || '[]');

function persist() {
  localStorage.setItem('ulp_products', JSON.stringify(PRODUCTS));
  localStorage.setItem('ulp_orders',   JSON.stringify(orders));
  localStorage.setItem('ulp_users',    JSON.stringify(users));
}

// ── ADMIN AUTH ──
function adminLogin() {
  const u = document.getElementById('admin-user').value.trim();
  const p = document.getElementById('admin-pw').value;
  if (u === ADMIN_CREDENTIALS.username && p === ADMIN_CREDENTIALS.password) {
    document.getElementById('auth-gate').classList.add('hidden');
    initAdmin();
  } else {
    toast('Invalid credentials');
  }
}

function initAdmin() {
  refreshDashboard();
  renderProductsTable();
  renderOrdersTable();
  renderCustomersTable();
  renderInventoryTable();
}

// ── PAGE NAVIGATION ──
function showPage(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  btn.classList.add('active');
  if (id === 'dashboard')  refreshDashboard();
  if (id === 'products')   renderProductsTable();
  if (id === 'orders')     renderOrdersTable();
  if (id === 'customers')  renderCustomersTable();
  if (id === 'inventory')  renderInventoryTable();
}

// ── DASHBOARD ──
function refreshDashboard() {
  PRODUCTS = JSON.parse(localStorage.getItem('ulp_products') || '[]');
  orders   = JSON.parse(localStorage.getItem('ulp_orders')   || '[]');
  users    = JSON.parse(localStorage.getItem('ulp_users')    || '[]');

  const revenue    = orders.reduce((s, o) => s + (o.total || 0), 0);
  const confirmed  = orders.filter(o => o.status === 'confirmed').length;
  const shipped    = orders.filter(o => o.status === 'shipped').length;
  const outOfStock = PRODUCTS.filter(p => !p.available).length;

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Revenue</div>
      <div class="stat-value">${fmt(revenue)}</div>
      <div class="stat-change">↑ All-time</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Total Orders</div>
      <div class="stat-value">${orders.length}</div>
      <div class="stat-change">${confirmed} confirmed · ${shipped} shipped</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Products</div>
      <div class="stat-value">${PRODUCTS.length}</div>
      <div class="stat-change">${PRODUCTS.filter(p => p.available).length} available</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Customers</div>
      <div class="stat-value">${users.length}</div>
      <div class="stat-change">Registered accounts</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Avg Order Value</div>
      <div class="stat-value">${fmt(orders.length ? Math.round(revenue / orders.length) : 0)}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Out of Stock</div>
      <div class="stat-value" style="color:${outOfStock > 0 ? '#f5c8b8' : 'var(--green-l)'}">
        ${outOfStock}
      </div>
      <div class="stat-change">products disabled</div>
    </div>
  `;

  const recent = [...orders].reverse().slice(0, 8);
  document.getElementById('recent-orders-table').innerHTML = recent.length
    ? `<table>
        <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Method</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${recent.map(o => orderRow(o)).join('')}</tbody>
      </table>`
    : '<div style="padding:2rem;text-align:center;color:var(--dim);font-size:0.75rem">No orders yet — they will appear here once customers place orders</div>';
}

// ── PRODUCTS TABLE ──
function renderProductsTable() {
  PRODUCTS = JSON.parse(localStorage.getItem('ulp_products') || '[]');
  const q = (document.getElementById('product-search')?.value || '').toLowerCase();
  const filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) || (p.sub || '').toLowerCase().includes(q)
  );

  document.getElementById('products-table').innerHTML = `
    <table>
      <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        ${filtered.length ? filtered.map(p => `
          <tr>
            <td><img class="product-thumb" src="${p.img}" alt="${p.name}" onerror="this.style.opacity=0.3"/></td>
            <td>
              <div style="font-weight:400;color:#e8d8c0">${p.name}</div>
              <div style="font-size:0.65rem;color:var(--dim)">${p.sub || ''}</div>
            </td>
            <td style="font-size:0.7rem">${p.category || ''}</td>
            <td>
              ${p.oldPrice ? `<div style="text-decoration:line-through;color:var(--dim);font-size:0.72rem">${fmt(p.oldPrice)}</div>` : ''}
              <div style="color:var(--gold-l)">${fmt(p.price)}</div>
            </td>
            <td><span class="status ${p.available ? 'status-available' : 'status-out'}">${p.available ? 'Available' : 'Out of Stock'}</span></td>
            <td style="display:flex;gap:0.4rem;flex-wrap:wrap">
              <button class="btn btn-outline btn-sm" onclick="openEditProduct(${p.id})">Edit</button>
              <button class="btn btn-sm ${p.available ? 'btn-red' : 'btn-green'}" onclick="toggleAvailability(${p.id})">
                ${p.available ? 'Disable' : 'Enable'}
              </button>
              <button class="btn btn-red btn-sm" onclick="deleteProduct(${p.id})">Delete</button>
            </td>
          </tr>
        `).join('') : '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--dim)">No products found</td></tr>'}
      </tbody>
    </table>
  `;
}

// ── PRODUCT FORM ──
function openAddProduct() {
  document.getElementById('modal-title').textContent = 'Add New Product';
  document.getElementById('modal-content').innerHTML = productForm(null);
  document.getElementById('modal-actions').innerHTML = `
    <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button class="btn btn-gold" onclick="saveProduct(null)">Add Product</button>
  `;
  openModal();
}

function openEditProduct(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return;
  document.getElementById('modal-title').textContent = 'Edit — ' + p.name;
  document.getElementById('modal-content').innerHTML = productForm(p);
  document.getElementById('modal-actions').innerHTML = `
    <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
    <button class="btn btn-gold" onclick="saveProduct(${id})">Save Changes</button>
  `;
  openModal();
}

function productForm(p) {
  return `
    <div class="field"><label>Product Name</label>
      <input type="text" id="f-name" value="${p?.name || ''}" placeholder="Velvet Noir Gown"/>
    </div>
    <div class="field"><label>Subtitle</label>
      <input type="text" id="f-sub" value="${p?.sub || ''}" placeholder="Evening · Floor-length"/>
    </div>
    <div class="field"><label>Category Tags (space-separated)</label>
      <input type="text" id="f-cat" value="${p?.category || ''}" placeholder="evening new"/>
    </div>
    <div class="form-half">
      <div class="field"><label>Price (${C})</label>
        <input type="number" id="f-price" value="${p?.price || ''}" placeholder="485000"/>
      </div>
      <div class="field"><label>Old / Original Price (optional)</label>
        <input type="number" id="f-old-price" value="${p?.oldPrice || ''}" placeholder="leave blank if no sale"/>
      </div>
    </div>
    <div class="field"><label>Image URL</label>
      <input type="text" id="f-img" value="${p?.img || ''}" placeholder="https://images.unsplash.com/..."/>
    </div>
    <div class="field"><label>Available Sizes (comma-separated)</label>
      <input type="text" id="f-sizes" value="${(p?.sizes || []).join(',')}" placeholder="XS,S,M,L,XL"/>
    </div>
    <div class="field"><label>Out-of-Stock Sizes (comma-separated)</label>
      <input type="text" id="f-out-sizes" value="${(p?.outSizes || []).join(',')}" placeholder="XL"/>
    </div>
    <div class="field"><label>Colors (format: #hex:Name,#hex:Name)</label>
      <input type="text" id="f-colors" value="${(p?.colors || []).map(c => c.hex + ':' + c.name).join(',')}" placeholder="#1a1410:Noir,#4a2c3a:Bordeaux"/>
    </div>
    <div class="form-half">
      <div class="field"><label>Star Rating (1–5)</label>
        <input type="number" id="f-rating" min="1" max="5" value="${p?.rating || 5}"/>
      </div>
      <div class="field"><label>Review Count</label>
        <input type="number" id="f-reviews" value="${p?.reviews || 0}"/>
      </div>
    </div>
    <div class="field"><label>Badge</label>
      <select id="f-badge">
        <option value="" ${!p?.badge ? 'selected' : ''}>None</option>
        <option value="new" ${p?.badge === 'new' ? 'selected' : ''}>New</option>
        <option value="sale" ${p?.badge === 'sale' ? 'selected' : ''}>Sale</option>
      </select>
    </div>
    <div class="field"><label>Availability</label>
      <select id="f-available">
        <option value="1" ${p?.available !== false ? 'selected' : ''}>Available</option>
        <option value="0" ${p?.available === false ? 'selected' : ''}>Out of Stock / Disabled</option>
      </select>
    </div>
  `;
}

function saveProduct(id) {
  const name  = document.getElementById('f-name').value.trim();
  const price = parseFloat(document.getElementById('f-price').value);
  if (!name || !price) { toast('Name and price are required'); return; }

  const colors = document.getElementById('f-colors').value
    .split(',').filter(Boolean)
    .map(c => { const [hex, name] = c.split(':'); return { hex: (hex || '').trim(), name: (name || '').trim() }; });

  const data = {
    name,
    sub:       document.getElementById('f-sub').value.trim(),
    category:  document.getElementById('f-cat').value.trim(),
    price,
    oldPrice:  parseFloat(document.getElementById('f-old-price').value) || null,
    img:       document.getElementById('f-img').value.trim(),
    sizes:     document.getElementById('f-sizes').value.split(',').map(s => s.trim()).filter(Boolean),
    outSizes:  document.getElementById('f-out-sizes').value.split(',').map(s => s.trim()).filter(Boolean),
    colors,
    rating:    parseInt(document.getElementById('f-rating').value) || 5,
    reviews:   parseInt(document.getElementById('f-reviews').value) || 0,
    badge:     document.getElementById('f-badge').value || null,
    available: document.getElementById('f-available').value === '1'
  };

  if (id) {
    const idx = PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) PRODUCTS[idx] = { ...PRODUCTS[idx], ...data };
    toast('Product updated ✓');
  } else {
    data.id = Date.now();
    PRODUCTS.push(data);
    toast('Product added ✓');
  }
  persist();
  closeModal();
  renderProductsTable();
}

function deleteProduct(id) {
  if (!confirm('Delete this product? This cannot be undone.')) return;
  PRODUCTS = PRODUCTS.filter(p => p.id !== id);
  persist();
  renderProductsTable();
  toast('Product deleted');
}

function toggleAvailability(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return;
  p.available = !p.available;
  persist();
  renderProductsTable();
  renderInventoryTable();
  toast(p.available ? 'Product enabled ✓' : 'Product disabled');
}

// ── ORDER ROW ──
function orderRow(o) {
  return `
    <tr>
      <td style="font-family:monospace;font-size:0.68rem;color:var(--gold)">${o.id}</td>
      <td>
        <div style="color:#e8d8c0">${o.customer?.name || '—'}</div>
        <div style="font-size:0.65rem;color:var(--dim)">${o.customer?.email || ''}</div>
      </td>
      <td style="color:var(--gold-l);white-space:nowrap">${fmt(o.total || 0)}</td>
      <td style="font-size:0.72rem;color:var(--dim)">${o.payment?.method || 'transfer'}</td>
      <td style="font-size:0.72rem">${new Date(o.date).toLocaleDateString('en-NG')}</td>
      <td><span class="status status-${o.status || 'confirmed'}">${o.status || 'confirmed'}</span></td>
      <td style="display:flex;gap:0.4rem;flex-wrap:wrap">
        <button class="btn btn-outline btn-sm" onclick="viewOrder('${o.id}')">View</button>
        <button class="btn btn-green btn-sm" onclick="updateOrderStatus('${o.id}','shipped')">Ship</button>
        <button class="btn btn-red btn-sm" onclick="updateOrderStatus('${o.id}','cancelled')">Cancel</button>
      </td>
    </tr>
  `;
}

function renderOrdersTable() {
  orders = JSON.parse(localStorage.getItem('ulp_orders') || '[]');
  const f = document.getElementById('order-filter')?.value || 'all';
  const filtered = f === 'all' ? orders : orders.filter(o => o.status === f);
  const sorted = [...filtered].reverse();

  document.getElementById('orders-table').innerHTML = sorted.length
    ? `<table>
        <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Method</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${sorted.map(o => orderRow(o)).join('')}</tbody>
       </table>`
    : '<div style="padding:2rem;text-align:center;color:var(--dim)">No orders found</div>';
}

function viewOrder(id) {
  const o = orders.find(o => o.id === id);
  if (!o) return;
  document.getElementById('modal-title').textContent = 'Order — ' + o.id;
  document.getElementById('modal-content').innerHTML = `
    <div class="form-half" style="margin-bottom:1rem">
      <div>
        <div style="font-size:0.6rem;color:var(--dim);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.3rem">Customer</div>
        <div style="color:#e8d8c0">${o.customer?.name}</div>
        <div style="font-size:0.75rem;color:var(--dim)">${o.customer?.email}</div>
        <div style="font-size:0.75rem;color:var(--dim)">${o.customer?.phone || ''}</div>
      </div>
      <div>
        <div style="font-size:0.6rem;color:var(--dim);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.3rem">Payment</div>
        <div style="text-transform:capitalize">${o.payment?.method || 'transfer'}</div>
        <div style="font-size:0.72rem;color:var(--dim)">${new Date(o.date).toLocaleString('en-NG')}</div>
      </div>
    </div>
    ${o.customer?.address ? `<div style="margin-bottom:1rem;font-size:0.78rem;color:var(--dim)">📍 ${o.customer.address}</div>` : ''}
    <div style="margin-bottom:1rem">
      <div style="font-size:0.6rem;color:var(--dim);letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.5rem">Items Ordered</div>
      ${(o.items || []).map(i => `
        <div style="display:flex;justify-content:space-between;padding:0.4rem 0;border-bottom:1px solid var(--border);font-size:0.78rem">
          <span style="color:#e8d8c0">${i.name} ×${i.qty}</span>
          <span style="color:var(--gold-l)">${fmt(i.price * i.qty)}</span>
        </div>
      `).join('')}
      <div style="display:flex;justify-content:space-between;padding:0.6rem 0;font-size:0.92rem">
        <strong>Total</strong>
        <strong style="color:var(--gold-l)">${fmt(o.total || 0)}</strong>
      </div>
    </div>
    <div class="field"><label>Update Order Status</label>
      <select id="edit-status">
        <option value="confirmed"  ${o.status === 'confirmed'  ? 'selected' : ''}>Confirmed</option>
        <option value="pending"    ${o.status === 'pending'    ? 'selected' : ''}>Pending</option>
        <option value="shipped"    ${o.status === 'shipped'    ? 'selected' : ''}>Shipped</option>
        <option value="cancelled"  ${o.status === 'cancelled'  ? 'selected' : ''}>Cancelled</option>
      </select>
    </div>
  `;
  document.getElementById('modal-actions').innerHTML = `
    <button class="btn btn-outline" onclick="closeModal()">Close</button>
    <button class="btn btn-gold" onclick="updateOrderStatus('${o.id}', document.getElementById('edit-status').value); closeModal()">Update Status</button>
  `;
  openModal();
}

function updateOrderStatus(id, status) {
  const o = orders.find(o => o.id === id);
  if (o) {
    o.status = status;
    persist();
    renderOrdersTable();
    refreshDashboard();
    toast('Order marked as ' + status + ' ✓');
  }
}

// ── CUSTOMERS TABLE ──
function renderCustomersTable() {
  users = JSON.parse(localStorage.getItem('ulp_users') || '[]');
  document.getElementById('customers-table').innerHTML = users.length
    ? `<table>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Joined</th><th>Orders</th><th>Actions</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td style="font-family:monospace;font-size:0.65rem;color:var(--dim)">${u.id}</td>
              <td style="color:#e8d8c0">${u.name}</td>
              <td>${u.email}</td>
              <td style="font-size:0.72rem">${new Date(u.joinedAt).toLocaleDateString('en-NG')}</td>
              <td>${(u.orders || []).length}</td>
              <td>
                <button class="btn btn-red btn-sm" onclick="deleteUser('${u.id}')">Remove</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>`
    : '<div style="padding:2rem;text-align:center;color:var(--dim)">No registered customers yet</div>';
}

function deleteUser(id) {
  if (!confirm('Remove this customer account?')) return;
  users = users.filter(u => u.id !== id);
  persist();
  renderCustomersTable();
  toast('Customer removed');
}

// ── INVENTORY TABLE ──
function renderInventoryTable() {
  PRODUCTS = JSON.parse(localStorage.getItem('ulp_products') || '[]');
  document.getElementById('inventory-table').innerHTML = `
    <table>
      <thead><tr><th>Product</th><th>Price</th><th>In-Stock Sizes</th><th>Out-of-Stock Sizes</th><th>Status</th><th>Toggle</th></tr></thead>
      <tbody>
        ${PRODUCTS.map(p => `
          <tr>
            <td>
              <div style="color:#e8d8c0">${p.name}</div>
              <div style="font-size:0.65rem;color:var(--dim)">${p.sub || ''}</div>
            </td>
            <td style="color:var(--gold-l);white-space:nowrap">${fmt(p.price)}</td>
            <td style="font-size:0.72rem">${(p.sizes || []).join(', ') || '—'}</td>
            <td style="font-size:0.72rem;color:#f5c8b8">${(p.outSizes || []).join(', ') || 'None'}</td>
            <td><span class="status ${p.available ? 'status-available' : 'status-out'}">${p.available ? 'In Stock' : 'Out of Stock'}</span></td>
            <td>
              <button class="btn btn-sm ${p.available ? 'btn-red' : 'btn-green'}" onclick="toggleAvailability(${p.id})">
                ${p.available ? 'Mark Out' : 'Mark In'}
              </button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ── SETTINGS ──
function saveSettings() {
  const newPw = document.getElementById('s-pw').value;
  if (newPw && newPw.length >= 4) ADMIN_CREDENTIALS.password = newPw;
  const settings = {
    storeName:       document.getElementById('s-name').value,
    paymentKey:      document.getElementById('s-stripe').value,
    paymentProvider: document.getElementById('s-provider').value,
    firebaseKey:     document.getElementById('s-firebase').value,
    firebaseProject: document.getElementById('s-fbproject').value,
    bankName:        document.getElementById('s-bank').value,
    accountNumber:   document.getElementById('s-acct').value,
    currency:        document.getElementById('s-currency').value,
    freeShipping:    document.getElementById('s-shipping').value,
  };
  localStorage.setItem('ulp_settings', JSON.stringify(settings));
  toast('Settings saved ✓');
}

// ── MODAL ──
function openModal()  { document.getElementById('modal-overlay').classList.add('open'); }
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }
document.addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

// ── TOAST ──
let _tt;
function toast(msg) {
  const t = document.getElementById('admin-toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_tt);
  _tt = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── EXPOSE GLOBALS ──
window.adminLogin           = adminLogin;
window.showPage             = showPage;
window.refreshDashboard     = refreshDashboard;
window.renderProductsTable  = renderProductsTable;
window.renderOrdersTable    = renderOrdersTable;
window.renderCustomersTable = renderCustomersTable;
window.renderInventoryTable = renderInventoryTable;
window.openAddProduct       = openAddProduct;
window.openEditProduct      = openEditProduct;
window.saveProduct          = saveProduct;
window.deleteProduct        = deleteProduct;
window.toggleAvailability   = toggleAvailability;
window.viewOrder            = viewOrder;
window.updateOrderStatus    = updateOrderStatus;
window.deleteUser           = deleteUser;
window.closeModal           = closeModal;
window.saveSettings         = saveSettings;
