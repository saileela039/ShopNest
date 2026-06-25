/* ===========================
   ShopNest - Main JavaScript
   Author: ShopNest
   Version: 1.0
=========================== */

/* ===========================
   PAGE LOADER
=========================== */
window.addEventListener('load', () => {
  const loader = document.getElementById('pageLoader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 600);
  }
});

/* ===========================
   NAVBAR: SCROLL EFFECT & HAMBURGER
=========================== */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

// Navbar scroll effect
window.addEventListener('scroll', () => {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }
  // Scroll to top button
  const scrollTop = document.getElementById('scrollTop');
  if (scrollTop) {
    scrollTop.classList.toggle('visible', window.scrollY > 300);
  }
});

// Hamburger toggle
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });
  // Close on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });
}

/* ===========================
   SCROLL TO TOP
=========================== */
const scrollTopBtn = document.getElementById('scrollTop');
if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===========================
   ACTIVE NAV LINK
=========================== */
const currentPage = window.location.pathname.split('/').pop();
document.querySelectorAll('.nav-links a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

/* ===========================
   SCROLL ANIMATIONS (Fade In)
=========================== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

/* ===========================
   TOAST NOTIFICATIONS
=========================== */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    warning: 'fa-exclamation-circle'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type !== 'success' ? type : ''}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.success}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* ===========================
   CART MANAGEMENT
=========================== */
let cart = JSON.parse(localStorage.getItem('shopnest_cart') || '[]');

function saveCart() {
  localStorage.setItem('shopnest_cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

function addToCart(id, name, price, image, category) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, image, category, qty: 1 });
  }
  saveCart();
  showToast(`"${name}" added to cart!`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCartPage();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty = Math.max(1, item.qty + delta);
    saveCart();
    renderCartPage();
  }
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// Initialize badge on load
document.addEventListener('DOMContentLoaded', updateCartBadge);

/* ===========================
   WISHLIST MANAGEMENT
=========================== */
let wishlist = JSON.parse(localStorage.getItem('shopnest_wishlist') || '[]');

function saveWishlist() {
  localStorage.setItem('shopnest_wishlist', JSON.stringify(wishlist));
  updateWishlistBadge();
}

function updateWishlistBadge() {
  document.querySelectorAll('.wishlist-badge').forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

function toggleWishlist(id, name, price, image, category) {
  const idx = wishlist.findIndex(item => item.id === id);
  if (idx === -1) {
    wishlist.push({ id, name, price, image, category });
    showToast(`"${name}" added to wishlist!`);
  } else {
    wishlist.splice(idx, 1);
    showToast(`"${name}" removed from wishlist.`, 'warning');
  }
  saveWishlist();
  // Update heart icons
  document.querySelectorAll(`.wishlist-btn[data-id="${id}"]`).forEach(btn => {
    btn.innerHTML = wishlist.find(i => i.id === id)
      ? '<i class="fas fa-heart" style="color:var(--accent)"></i>'
      : '<i class="far fa-heart"></i>';
  });
}

document.addEventListener('DOMContentLoaded', updateWishlistBadge);

/* ===========================
   CART PAGE RENDERING
=========================== */
function renderCartPage() {
  const cartBody = document.getElementById('cartItemsBody');
  const cartTotal = document.getElementById('cartTotal');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const emptyState = document.getElementById('cartEmpty');
  const cartTable = document.getElementById('cartTable');

  if (!cartBody) return;

  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (cartTable) cartTable.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (cartTable) cartTable.style.display = 'block';

  cartBody.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-product">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=120&q=60'">
        <div>
          <div class="cart-product-name">${item.name}</div>
          <div class="cart-product-variant">${item.category || 'General'}</div>
        </div>
      </div>
      <div class="cart-price">$${item.price.toFixed(2)}</div>
      <div>
        <div class="qty-selector">
          <button class="qty-btn" onclick="updateQty('${item.id}', -1)">−</button>
          <input class="qty-input" type="text" value="${item.qty}" readonly>
          <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <div class="cart-total">$${(item.price * item.qty).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart('${item.id}')">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');

  const subtotal = getCartTotal();
  const shipping = subtotal > 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (cartSubtotal) cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;

  const shippingEl = document.getElementById('shippingCost');
  const taxEl = document.getElementById('taxAmount');
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('cartItemsBody')) renderCartPage();
});

/* ===========================
   COUPON CODE
=========================== */
function applyCoupon() {
  const input = document.getElementById('couponInput');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  const validCoupons = {
    'SAVE10': 10,
    'FIRST20': 20,
    'SHOPNEST': 15
  };
  if (validCoupons[code]) {
    showToast(`Coupon applied! ${validCoupons[code]}% off.`);
    input.disabled = true;
  } else {
    showToast('Invalid coupon code.', 'error');
  }
}

/* ===========================
   CATEGORY FILTER (Products Page)
=========================== */
function filterByCategory(category) {
  document.querySelectorAll('.category-card').forEach(card => {
    card.classList.toggle('active', card.dataset.category === category);
  });
  document.querySelectorAll('.product-card').forEach(card => {
    const match = category === 'all' || card.dataset.category === category;
    card.parentElement.style.display = match ? '' : 'none';
  });
}

/* ===========================
   VIEW TOGGLE (Products Page)
=========================== */
function setView(type) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === type);
  });
  grid.classList.toggle('list-view', type === 'list');
}

/* ===========================
   COUNTDOWN TIMER
=========================== */
function startTimer(elementId, duration) {
  const el = document.getElementById(elementId);
  if (!el) return;

  function update() {
    const h = Math.floor(duration / 3600);
    const m = Math.floor((duration % 3600) / 60);
    const s = duration % 60;

    const pad = (n) => String(n).padStart(2, '0');

    const blocks = el.querySelectorAll('.timer-block .num');
    if (blocks.length >= 3) {
      blocks[0].textContent = pad(h);
      blocks[1].textContent = pad(m);
      blocks[2].textContent = pad(s);
    }

    if (duration > 0) {
      duration--;
      setTimeout(update, 1000);
    }
  }
  update();
}

document.addEventListener('DOMContentLoaded', () => {
  startTimer('dealTimer', 4 * 3600 + 23 * 60 + 45);
});

/* ===========================
   PRODUCT GALLERY (Detail Page)
=========================== */
function switchImage(thumb, src) {
  const mainImg = document.getElementById('mainProductImg');
  if (mainImg) mainImg.src = src;

  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

/* ===========================
   SIZE SELECTION
=========================== */
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('size-btn')) {
    const siblings = e.target.closest('.size-options');
    if (siblings) {
      siblings.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
    }
  }
});

/* ===========================
   PRODUCT TABS
=========================== */
function switchTab(btn, tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  const tab = document.getElementById(tabId);
  if (tab) tab.classList.add('active');
}

/* ===========================
   AUTH PAGE - TAB SWITCHING
=========================== */
function switchAuthTab(tabName) {
  document.querySelectorAll('.auth-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });
  document.querySelectorAll('.auth-form').forEach(f => {
    f.classList.toggle('active', f.id === tabName + 'Form');
  });
}

/* ===========================
   ACCOUNT PAGE - PANEL SWITCHING
=========================== */
function switchAccountPanel(panelId) {
  document.querySelectorAll('.account-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.panel === panelId);
  });
  document.querySelectorAll('.account-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === panelId);
  });
}

/* ===========================
   FILTER GROUP COLLAPSE
=========================== */
document.addEventListener('click', (e) => {
  const groupHeader = e.target.closest('.filter-group h4');
  if (groupHeader) {
    groupHeader.closest('.filter-group').classList.toggle('collapsed');
  }
});

/* ===========================
   PRICE RANGE SLIDER
=========================== */
const priceRange = document.getElementById('priceRange');
const priceMax = document.getElementById('priceMaxVal');
if (priceRange && priceMax) {
  priceRange.addEventListener('input', () => {
    priceMax.textContent = '$' + priceRange.value;
  });
}

/* ===========================
   SEARCH FUNCTIONALITY
=========================== */
document.querySelectorAll('.nav-search input').forEach(input => {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) {
        window.location.href = `products.html?search=${encodeURIComponent(q)}`;
      }
    }
  });
});

/* ===========================
   NEWSLETTER FORM
=========================== */
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input[type="email"]');
    if (email && email.value) {
      showToast('Thank you for subscribing!');
      email.value = '';
    }
  });
}

/* ===========================
   LOGIN FORM
=========================== */
const loginForm = document.getElementById('loginFormEl');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value;
    if (email) {
      // Save mock user session
      localStorage.setItem('shopnest_user', JSON.stringify({ email, name: 'Guest User' }));
      showToast('Login successful! Redirecting...');
      setTimeout(() => { window.location.href = 'account.html'; }, 1500);
    }
  });
}

/* ===========================
   REGISTER FORM
=========================== */
const registerForm = document.getElementById('registerFormEl');
if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = registerForm.querySelector('input[name="name"]').value;
    const email = registerForm.querySelector('input[type="email"]').value;
    if (name && email) {
      localStorage.setItem('shopnest_user', JSON.stringify({ email, name }));
      showToast('Account created! Redirecting...');
      setTimeout(() => { window.location.href = 'account.html'; }, 1500);
    }
  });
}

/* ===========================
   CHECKOUT FORM
=========================== */
const checkoutForm = document.getElementById('checkoutFormEl');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    cart = [];
    saveCart();
    showToast('Order placed successfully! 🎉');
    setTimeout(() => { window.location.href = 'index.html'; }, 2000);
  });
}

/* ===========================
   PAYMENT METHOD SELECTION
=========================== */
document.querySelectorAll('.payment-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    opt.querySelector('input[type="radio"]').checked = true;
  });
});

/* ===========================
   CONTACT FORM
=========================== */
const contactForm = document.getElementById('contactFormEl');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Message sent! We\'ll get back to you soon.');
    contactForm.reset();
  });
}

/* ===========================
   SMOOTH HOVER RIPPLE (Buttons)
=========================== */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const ripple = document.createElement('span');
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `
    position: absolute;
    width: ${size}px; height: ${size}px;
    left: ${e.clientX - rect.left - size/2}px;
    top: ${e.clientY - rect.top - size/2}px;
    background: rgba(255,255,255,0.25);
    border-radius: 50%;
    transform: scale(0);
    animation: ripple 0.5s ease;
    pointer-events: none;
  `;
  const style = document.createElement('style');
  style.textContent = '@keyframes ripple { to { transform: scale(2.5); opacity: 0; } }';
  document.head.appendChild(style);
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
});

/* ===========================
   PRODUCT QUANTITY (Detail Page)
=========================== */
function changeQty(delta) {
  const input = document.getElementById('productQty');
  if (!input) return;
  let val = parseInt(input.value) + delta;
  if (val < 1) val = 1;
  input.value = val;
}

/* ===========================
   ADD TO CART FROM DETAIL PAGE
=========================== */
function addDetailToCart() {
  const qty = parseInt(document.getElementById('productQty')?.value || '1');
  const id = document.body.dataset.productId || 'detail-1';
  const name = document.getElementById('detailProductName')?.textContent || 'Product';
  const priceText = document.getElementById('detailProductPrice')?.textContent || '0';
  const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
  const image = document.getElementById('mainProductImg')?.src || '';

  for (let i = 0; i < qty; i++) {
    addToCart(id, name, price, image, 'Featured');
  }
}

/* ===========================
   INIT ON LOAD
=========================== */
document.addEventListener('DOMContentLoaded', () => {
  // Mark active nav link
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
    if (link.getAttribute('href') === page) link.classList.add('active');
  });

  // Load user data in account page
  const user = JSON.parse(localStorage.getItem('shopnest_user') || 'null');
  if (user) {
    document.querySelectorAll('.user-name-display').forEach(el => el.textContent = user.name);
    document.querySelectorAll('.user-email-display').forEach(el => el.textContent = user.email);
  }
});
