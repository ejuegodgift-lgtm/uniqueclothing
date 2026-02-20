# Unique Luxury Products 👗
### Full E-Commerce Dress Store + Admin Panel
**Currency: NGN (₦) · Database: Firebase · Payment: Generic / Manual**

---

## 📁 Project Structure
```
project/
├── index.html              ← Customer storefront
├── admin.html              ← Admin management panel
├── readme.md               ← This file
├── .playground/
│   └── info.json           ← Project metadata
└── js/
    ├── app.js              ← Store logic (cart, auth, checkout)
    └── main.js             ← Admin panel logic
```

---

## 🚀 Features

### Customer Store (index.html)
- ✅ Product grid with category filtering
- ✅ Animated hamburger menu with slide-out drawer
- ✅ Add to bag, wishlist toggle
- ✅ Slide-in cart panel with item management
- ✅ Checkout form: Bank Transfer, Card, or USSD
- ✅ User registration & login (localStorage → upgrade to Firebase Auth)
- ✅ Order confirmation overlay
- ✅ All prices in ₦ NGN, formatted with toLocaleString('en-NG')

### Admin Panel (admin.html)
- ✅ Password-protected login gate
- ✅ Dashboard — revenue, orders, customers, stock stats
- ✅ Products — add, edit, delete, enable/disable
- ✅ Orders — view full details, update status (confirmed/shipped/cancelled)
- ✅ Customers — view accounts, delete users
- ✅ Inventory — quick in/out-of-stock toggle per product
- ✅ Settings — payment keys, Firebase config, bank details, currency

---

## 🔥 Firebase Setup (Database & Auth)

1. Go to **https://console.firebase.google.com**
2. Create a new project → Add Web App
3. Copy your `firebaseConfig` object
4. Open **Admin Panel → Settings** and paste:
   - Firebase API Key
   - Firebase Project ID
5. In `js/app.js`, replace the `CONFIG.firebase_config` object with your real values
6. In Firebase Console, enable:
   - **Authentication** → Email/Password sign-in
   - **Firestore Database** → Start in test mode, then secure with rules
7. Replace `localStorage` calls in `app.js` with `firestore.collection().set()` / `.get()`

**Example Firestore write (replace localStorage):**
```js
// Instead of: localStorage.setItem('ulp_orders', JSON.stringify(orders))
firebase.firestore().collection('orders').doc(order.id).set(order);

// Instead of: JSON.parse(localStorage.getItem('ulp_users'))
const snap = await firebase.firestore().collection('users').get();
const users = snap.docs.map(d => d.data());
```

---

## 💳 Payment Gateway Setup

The store currently supports **3 payment methods** out of the box:

| Method | How it works |
|---|---|
| 🏦 Bank Transfer | Customer sees your bank details, uploads proof |
| 💳 Card | Placeholder UI — wire up Paystack/Flutterwave |
| 📱 USSD | Shows USSD codes for GTBank, Access, Zenith |

### To connect Paystack (recommended for Nigeria):
1. Sign up at **https://paystack.com**
2. Get your public key: `pk_live_...`
3. Paste it in **Admin → Settings → Payment Gateway Key**
4. Replace the `processPayment()` card section in `js/app.js` with:
```js
const handler = PaystackPop.setup({
  key: CONFIG.payment_public_key,
  email: document.getElementById('pay-email').value,
  amount: total * 100,  // Paystack uses kobo
  currency: 'NGN',
  callback: (response) => { saveOrder(response.reference); },
  onClose: () => showToast('Payment cancelled')
});
handler.openIframe();
```
5. Add this script to `index.html`:
```html
<script src="https://js.paystack.co/v1/inline.js"></script>
```

### To connect Flutterwave:
1. Sign up at **https://flutterwave.com**
2. Get public key: `FLWPUBK_...`
3. Use their inline JS: `https://checkout.flutterwave.com/v3.js`

---

## 🔒 Security Checklist

| Item | Status | Action Required |
|---|---|---|
| Admin password | ⚠️ Default | Change in `js/main.js` → `ADMIN_CREDENTIALS` |
| User passwords | ⚠️ Client-side hash | Upgrade to Firebase Authentication |
| Payment data | ✅ Not stored | Card fields are display only |
| HTTPS | ⚠️ Local only | Required for card payments in production |
| API keys | ⚠️ In JS config | Move to server environment variables |
| Firebase rules | ⚠️ Test mode | Set proper Firestore security rules |

---

## 💻 Deploying

### Free hosting options:
- **Netlify**: Drag the project folder to https://app.netlify.com/drop
- **Vercel**: Run `npx vercel` in the project folder
- **Firebase Hosting**: Run `firebase deploy`

### HTTPS is required for:
- Card payment gateways (Paystack, Flutterwave, Stripe)
- All above hosting platforms provide free HTTPS automatically ✅

---

## 🛠 Quick Customization

| What to change | Where |
|---|---|
| Store name | `index.html` `<title>` and `<h1>`, `CONFIG.store_name` in `app.js` |
| Bank account details | Admin → Settings, or `index.html` transfer section |
| Product prices | Admin → Products → Edit |
| Admin password | `js/main.js` → `ADMIN_CREDENTIALS.password` |
| Free shipping threshold | `CONFIG.free_shipping_threshold` in `app.js` |
| Add new products | Admin Panel → Products → + Add Product |

---

© 2025 Unique Luxury Products · Built with ❤️ for Nigerian luxury fashion
