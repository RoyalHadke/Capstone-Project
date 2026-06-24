/* =====================================================================
   TrailGear — app.js
   All dynamic behaviour for the capstone project:
   - product catalogue rendering (search / filter / sort)
   - cart (add / remove / qty / persisted in localStorage)
   - product detail modal
   - mobile nav toggle
   - contact form validation
   No external libraries — vanilla JS only.
   ===================================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------------------
     1. PRODUCT CATALOGUE
     In a real deployment this would come from an API; for the
     capstone it's an in-memory dataset so the app works fully
     offline with zero extra network requests.
  --------------------------------------------------------------- */
  const PRODUCTS = [
    { id: 'p1',  name: 'Summit Pro Tent (2P)',      category: 'Tents',       price: 249.99, elevation: 'ALT 3200m', icon: 'tent.svg',
      desc: 'A free-standing 2-person tent with a double-wall design, built to shrug off wind above the treeline.' },
    { id: 'p2',  name: 'Basecamp Tent (4P)',        category: 'Tents',       price: 329.99, elevation: 'ALT 1800m', icon: 'tent.svg',
      desc: 'Roomy 4-person family of tent with two doors and a vestibule for boots and packs.' },
    { id: 'p3',  name: 'Trailblazer Backpack 40L',  category: 'Backpacks',   price: 129.99, elevation: 'ALT 2400m', icon: 'backpack.svg',
      desc: 'A 40-litre overnight pack with a ventilated back panel and a rain cover tucked in the base.' },
    { id: 'p4',  name: 'Daypack 22L',               category: 'Backpacks',   price: 79.99,  elevation: 'ALT 900m',  icon: 'backpack.svg',
      desc: 'Light enough to forget you\'re wearing it — built for day hikes and city-to-summit commutes.' },
    { id: 'p5',  name: 'Ridge Hiking Boots',        category: 'Footwear',    price: 159.99, elevation: 'ALT 2800m', icon: 'boots.svg',
      desc: 'Waterproof leather boots with a Vibram outsole, broken in faster than most.' },
    { id: 'p6',  name: 'Alpine Trek Boots',         category: 'Footwear',    price: 174.99, elevation: 'ALT 3600m', icon: 'boots.svg',
      desc: 'Stiffer midsole for scree and snowfields, with a built-in gaiter clip.' },
    { id: 'p7',  name: 'Glow Lantern Mini',         category: 'Lighting',    price: 34.99,  elevation: 'ALT 0m',    icon: 'lantern.svg',
      desc: 'Collapsible, rechargeable, and bright enough to light a whole tent vestibule.' },
    { id: 'p8',  name: 'Solar Lantern Pro',         category: 'Lighting',    price: 49.99,  elevation: 'ALT 0m',    icon: 'lantern.svg',
      desc: 'Tops up off a daypack all afternoon, then runs the campsite all night.' },
    { id: 'p9',  name: 'Insulated Trail Bottle 1L', category: 'Accessories', price: 24.99,  elevation: 'ALT —',    icon: 'bottle.svg',
      desc: 'Keeps water cold for 24 hours or coffee hot for 12 — double-wall stainless steel.' },
    { id: 'p10', name: 'Compass & Map Kit',         category: 'Accessories', price: 19.99,  elevation: 'ALT —',    icon: 'compass.svg',
      desc: 'A baseplate compass paired with a waterproof map case, no batteries required.' },
    { id: 'p11', name: 'Storm Shell Jacket',        category: 'Apparel',     price: 189.99, elevation: 'ALT 3000m', icon: 'jacket.svg',
      desc: 'Fully seam-sealed hardshell that packs down to the size of a water bottle.' },
    { id: 'p12', name: 'Fleece Trail Gloves',       category: 'Apparel',     price: 22.99,  elevation: 'ALT 2200m', icon: 'gloves.svg',
      desc: 'Touchscreen-friendly liner gloves, thin enough to wear under shell mittens.' },
  ];

  /* ---------------------------------------------------------------
     2. STATE
  --------------------------------------------------------------- */
  const state = {
    search: '',
    category: 'all',
    sort: 'default',
    cart: loadCart(), // [{id, qty}]
  };

  /* ---------------------------------------------------------------
     3. DOM REFS
  --------------------------------------------------------------- */
  const grid          = document.getElementById('productGrid');
  const emptyState    = document.getElementById('emptyState');
  const resultCount   = document.getElementById('resultCount');
  const searchInput   = document.getElementById('searchInput');
  const categoryWrap  = document.getElementById('categoryFilters');
  const sortSelect    = document.getElementById('sortSelect');

  const cartToggle    = document.getElementById('cartToggle');
  const cartDrawer    = document.getElementById('cartDrawer');
  const closeCartBtn  = document.getElementById('closeCart');
  const overlay       = document.getElementById('overlay');
  const cartItemsWrap = document.getElementById('cartItems');
  const cartSubtotal  = document.getElementById('cartSubtotal');
  const cartCountEl   = document.getElementById('cartCount');
  const checkoutBtn   = document.getElementById('checkoutBtn');

  const modal         = document.getElementById('productModal');
  const modalOverlay  = document.getElementById('modalOverlay');
  const modalContent  = document.getElementById('modalContent');
  const closeModalBtn = document.getElementById('closeModal');

  const navToggle     = document.getElementById('navToggle');
  const mainNav       = document.getElementById('mainNav');

  const contactForm   = document.getElementById('contactForm');
  const formSuccess    = document.getElementById('formSuccess');

  const toast         = document.getElementById('toast');

  /* ---------------------------------------------------------------
     4. RENDERING — products
  --------------------------------------------------------------- */
  function getVisibleProducts() {
    let list = PRODUCTS.filter(p => {
      const matchesCategory = state.category === 'all' || p.category === state.category;
      const matchesSearch = p.name.toLowerCase().includes(state.search) ||
                             p.category.toLowerCase().includes(state.search);
      return matchesCategory && matchesSearch;
    });

    switch (state.sort) {
      case 'price-asc':  list = list.slice().sort((a, b) => a.price - b.price); break;
      case 'price-desc': list = list.slice().sort((a, b) => b.price - a.price); break;
      case 'name-asc':   list = list.slice().sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break; // featured / catalogue order
    }
    return list;
  }

  function renderGrid() {
    const list = getVisibleProducts();
    resultCount.textContent = state.category === 'all' && !state.search
      ? `Showing all ${list.length} items`
      : `Showing ${list.length} of ${PRODUCTS.length} items`;

    emptyState.hidden = list.length !== 0;
    grid.hidden = list.length === 0;

    // Build markup once and assign — fewer reflows than per-card DOM ops.
    grid.innerHTML = list.map(cardTemplate).join('');
  }

  function cardTemplate(p) {
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="card-media">
          <span class="elevation-tag">${p.elevation}</span>
          <img src="assets/icons/${p.icon}" alt="${p.name}" loading="lazy" width="120" height="120">
        </div>
        <span class="card-category">${p.category}</span>
        <h3 class="card-title" data-action="open-modal" data-id="${p.id}">${p.name}</h3>
        <div class="card-row">
          <span class="card-price">$${p.price.toFixed(2)}</span>
          <button class="add-btn" data-action="add-to-cart" data-id="${p.id}">Add to cart</button>
        </div>
      </article>`;
  }

  // Event delegation: one listener instead of one per card/button.
  grid.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const id = target.dataset.id;
    if (target.dataset.action === 'add-to-cart') {
      addToCart(id);
    } else if (target.dataset.action === 'open-modal') {
      openModal(id);
    }
  });

  /* ---------------------------------------------------------------
     5. FILTER / SEARCH / SORT controls
  --------------------------------------------------------------- */
  function debounce(fn, delay = 200) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  searchInput.addEventListener('input', debounce((e) => {
    state.search = e.target.value.trim().toLowerCase();
    renderGrid();
  }, 180));

  categoryWrap.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    categoryWrap.querySelectorAll('.chip').forEach(c => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    state.category = chip.dataset.category;
    renderGrid();
  });

  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderGrid();
  });

  /* ---------------------------------------------------------------
     6. CART — persisted to localStorage
  --------------------------------------------------------------- */
  function loadCart() {
    try {
      const raw = localStorage.getItem('trailgear-cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem('trailgear-cart', JSON.stringify(state.cart));
  }

  function addToCart(id) {
    const line = state.cart.find(item => item.id === id);
    if (line) {
      line.qty += 1;
    } else {
      state.cart.push({ id, qty: 1 });
    }
    saveCart();
    renderCart();
    const product = PRODUCTS.find(p => p.id === id);
    showToast(`${product.name} added to your pack`);
  }

  function changeQty(id, delta) {
    const line = state.cart.find(item => item.id === id);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) {
      state.cart = state.cart.filter(item => item.id !== id);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
  }

  function cartTotal() {
    return state.cart.reduce((sum, line) => {
      const product = PRODUCTS.find(p => p.id === line.id);
      return product ? sum + product.price * line.qty : sum;
    }, 0);
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, line) => sum + line.qty, 0);
    cartCountEl.textContent = totalQty;

    if (state.cart.length === 0) {
      cartItemsWrap.innerHTML = `<p class="cart-empty">Your pack is empty. Add some gear from the shop.</p>`;
    } else {
      cartItemsWrap.innerHTML = state.cart.map(line => {
        const p = PRODUCTS.find(pr => pr.id === line.id);
        if (!p) return '';
        return `
          <div class="cart-item">
            <div class="cart-item-media"><img src="assets/icons/${p.icon}" alt="${p.name}" loading="lazy" width="56" height="56"></div>
            <div>
              <p class="cart-item-name">${p.name}</p>
              <p class="cart-item-price">$${p.price.toFixed(2)}</p>
              <div class="qty-row">
                <button class="qty-btn" data-action="dec" data-id="${p.id}">−</button>
                <span class="qty-value">${line.qty}</span>
                <button class="qty-btn" data-action="inc" data-id="${p.id}">+</button>
              </div>
            </div>
            <button class="remove-btn" data-action="remove" data-id="${p.id}">Remove</button>
          </div>`;
      }).join('');
    }

    cartSubtotal.textContent = `$${cartTotal().toFixed(2)}`;
  }

  cartItemsWrap.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === 'inc') changeQty(id, 1);
    if (action === 'dec') changeQty(id, -1);
    if (action === 'remove') removeFromCart(id);
  });

  function openCart() {
    cartDrawer.classList.add('is-open');
    overlay.classList.add('is-active');
  }
  function closeCart() {
    cartDrawer.classList.remove('is-open');
    overlay.classList.remove('is-active');
  }
  cartToggle.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  checkoutBtn.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Your pack is empty — add some gear first');
      return;
    }
    showToast('Order placed — thanks for shopping TrailGear!');
    state.cart = [];
    saveCart();
    renderCart();
    closeCart();
  });

  /* ---------------------------------------------------------------
     7. PRODUCT DETAIL MODAL
  --------------------------------------------------------------- */
  function openModal(id) {
    const p = PRODUCTS.find(pr => pr.id === id);
    if (!p) return;
    modalContent.innerHTML = `
      <div class="modal-media"><img src="assets/icons/${p.icon}" alt="${p.name}" loading="lazy" width="140" height="140"></div>
      <span class="card-category">${p.category} · ${p.elevation}</span>
      <h2>${p.name}</h2>
      <p class="modal-desc">${p.desc}</p>
      <div class="modal-price-row">
        <span class="modal-price">$${p.price.toFixed(2)}</span>
        <button class="btn btn-primary" data-action="add-to-cart" data-id="${p.id}">Add to cart</button>
      </div>`;
    modal.classList.add('is-open');
    modalOverlay.classList.add('is-active');
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modalOverlay.classList.remove('is-active');
  }

  modalContent.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action="add-to-cart"]');
    if (target) addToCart(target.dataset.id);
  });
  closeModalBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeCart();
    }
  });

  /* ---------------------------------------------------------------
     8. MOBILE NAV
  --------------------------------------------------------------- */
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('[data-nav]').forEach(link => {
    link.addEventListener('click', () => mainNav.classList.remove('is-open'));
  });

  /* ---------------------------------------------------------------
     9. CONTACT FORM — client-side validation, no backend
  --------------------------------------------------------------- */
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'cf-name', test: v => v.trim().length > 1, msg: 'Please enter your name.' },
      { id: 'cf-email', test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Please enter a valid email.' },
      { id: 'cf-message', test: v => v.trim().length > 5, msg: 'Message is a little short — tell us more.' },
    ];

    fields.forEach(({ id, test, msg }) => {
      const input = document.getElementById(id);
      const errorEl = document.querySelector(`[data-error-for="${id}"]`);
      if (!test(input.value)) {
        errorEl.textContent = msg;
        valid = false;
      } else {
        errorEl.textContent = '';
      }
    });

    if (valid) {
      formSuccess.hidden = false;
      contactForm.reset();
    } else {
      formSuccess.hidden = true;
    }
  });

  /* ---------------------------------------------------------------
     10. TOAST
  --------------------------------------------------------------- */
  let toastTimer;
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-shown');
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2200);
  }

  /* ---------------------------------------------------------------
     11. INIT
  --------------------------------------------------------------- */
  document.getElementById('year').textContent = new Date().getFullYear();
  renderGrid();
  renderCart();
})();
