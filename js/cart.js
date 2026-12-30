const CART_KEY = 'lovedGearCart';

// Replace with your Worker URL after Step 3
const CHECKOUT_URL = 'https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find(i => i.sku === item.sku);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart(cart);
}

function setQty(sku, qty) {
  const cart = getCart();
  const item = cart.find(i => i.sku === sku);
  if (!item) return;
  item.qty = Math.max(1, Math.min(99, qty));
  saveCart(cart);
}

function removeFromCart(sku) {
  saveCart(getCart().filter(i => i.sku !== sku));
}

function cartCount() {
  return getCart().reduce((total, i) => total + i.qty, 0);
}

function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = cartCount();
  });
}

async function checkout() {
  const items = getCart().map(i => ({ sku: i.sku, qty: i.qty }));
  if (items.length === 0) return;

  const button = document.getElementById('checkout-button');
  if (button) button.disabled = true;

  try {
    const res = await fetch(CHECKOUT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items })
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'Checkout failed');
    window.location.href = data.url;
  } catch (err) {
    alert('Sorry, checkout could not start. Please try again.');
    if (button) button.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', updateCartCount);
