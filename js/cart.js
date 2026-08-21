/**
 * SNEAKSTORE Cart Engine (js/cart.js)
 * Reusable CartManager backed by localStorage (key: sneakstore_cart).
 * Handles cart item additions, deduplication by size, quantity minimums, free shipping calculations,
 * and dynamic UI rendering for cart.html.
 */

const STORAGE_KEY = 'sneakstore_cart';

const CartManager = {
  items: [],

  init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.items = JSON.parse(stored);
      } else {
        this.items = [];
      }
    } catch (e) {
      console.error('Error loading cart from localStorage:', e);
      this.items = [];
    }
    this.broadcastChange();
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
    this.broadcastChange();
  },

  getItems() {
    return this.items;
  },

  addItem(productId, size, quantity = 1) {
    const numericSize = parseFloat(size);
    const qty = Math.max(1, parseInt(quantity, 10));

    // Deduplicate: same product and same size increase quantity
    const existingIndex = this.items.findIndex(
      item => item.productId === productId && item.size === numericSize
    );

    if (existingIndex > -1) {
      this.items[existingIndex].quantity += qty;
    } else {
      this.items.push({
        productId,
        size: numericSize,
        quantity: qty
      });
    }

    this.save();
  },

  removeItem(productId, size) {
    const numericSize = parseFloat(size);
    this.items = this.items.filter(
      item => !(item.productId === productId && item.size === numericSize)
    );
    this.save();
  },

  updateQuantity(productId, size, newQty) {
    const numericSize = parseFloat(size);
    const qty = parseInt(newQty, 10);

    // Quantity minimum of 1; if 0 or less, remove item
    if (qty <= 0) {
      this.removeItem(productId, numericSize);
      return;
    }

    const target = this.items.find(
      item => item.productId === productId && item.size === numericSize
    );

    if (target) {
      target.quantity = qty;
      this.save();
    }
  },

  clearCart() {
    this.items = [];
    this.save();
  },

  getItemCount() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  },

  getSubtotal() {
    return this.items.reduce((sum, item) => {
      const product = SNEAKSTORE_PRODUCTS.find(p => p.id === item.productId || p.code === item.productId);
      const price = product ? product.price : 0;
      return sum + (price * item.quantity);
    }, 0);
  },

  getShipping() {
    // FREE for all orders in this demo
    return 0;
  },

  getTotal() {
    return this.getSubtotal() + this.getShipping();
  },

  isEmpty() {
    return this.items.length === 0;
  },

  broadcastChange() {
    // Update header cart badge counters
    const count = this.getItemCount();
    const badges = document.querySelectorAll('.cart-count-badge');
    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    });

    // Broadcast custom event
    window.dispatchEvent(new CustomEvent('sneakstore:cartUpdated', {
      detail: {
        count: count,
        subtotal: this.getSubtotal(),
        shipping: this.getShipping(),
        total: this.getTotal(),
        items: this.items
      }
    }));
  }
};

// Expose CartState alias for backward compatibility
window.CartState = CartManager;
window.CartManager = CartManager;

// --------------------------------------------------------------------------
// Rendering Logic for cart.html
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  CartManager.init();

  const itemsListContainer = document.getElementById('cart-items-list');
  const activeLayout = document.getElementById('active-cart-layout');
  const emptyView = document.getElementById('empty-cart-view');

  if (!itemsListContainer && !activeLayout) return;

  function renderCartPage() {
    if (CartManager.isEmpty()) {
      if (activeLayout) activeLayout.style.display = 'none';
      if (emptyView) emptyView.style.display = 'block';
      return;
    }

    if (activeLayout) activeLayout.style.display = 'grid';
    if (emptyView) emptyView.style.display = 'none';

    const cartItems = CartManager.getItems();

    if (itemsListContainer) {
      itemsListContainer.innerHTML = cartItems.map(item => {
        // Find product or fallback to placeholder for invalid product
        const product = SNEAKSTORE_PRODUCTS.find(p => p.id === item.productId || p.code === item.productId) || {
          name: 'SNEAKSTORE SILHOUETTE',
          price: 6999,
          formattedPrice: '₹6,999',
          image: 'assets/images/products/velocity.webp',
          category: 'Performance',
          colorway: 'Default'
        };

        const itemSubtotal = product.price * item.quantity;

        return `
          <article class="cart-item-card" data-id="${item.productId}" data-size="${item.size}">
            <div class="cart-item-image-box">
              <img src="${product.image}" alt="${product.name}" />
            </div>

            <div class="cart-item-info">
              <span class="product-category">${product.category}</span>
              <h3 class="cart-item-title">
                <a href="product.html?id=${item.productId}">${product.name}</a>
              </h3>
              <div class="cart-item-meta">
                <div>SIZE: <span>US ${item.size}</span></div>
                <div>COLOR: <span>${product.colorway || (product.colors ? product.colors[0] : 'Void Cyan')}</span></div>
              </div>
              <div class="cart-item-price-unit" style="margin-top: 0.5rem;">
                ₹${product.price.toLocaleString('en-IN')} each
              </div>
            </div>

            <div class="cart-item-actions">
              <div class="cart-item-subtotal">₹${itemSubtotal.toLocaleString('en-IN')}</div>

              <div class="quantity-stepper">
                <button class="stepper-btn btn-qty-minus" data-id="${item.productId}" data-size="${item.size}" aria-label="Decrease quantity">-</button>
                <span class="stepper-value">${item.quantity}</span>
                <button class="stepper-btn btn-qty-plus" data-id="${item.productId}" data-size="${item.size}" aria-label="Increase quantity">+</button>
              </div>

              <button class="remove-item-btn" data-id="${item.productId}" data-size="${item.size}" aria-label="Remove item">
                ✕ Remove
              </button>
            </div>
          </article>
        `;
      }).join('');

      // Quantity Decrease (-) Event Listener
      itemsListContainer.querySelectorAll('.btn-qty-minus').forEach(btn => {
        btn.addEventListener('click', () => {
          const pId = btn.dataset.id;
          const size = btn.dataset.size;
          const currentItem = CartManager.getItems().find(i => i.productId === pId && i.size === parseFloat(size));
          if (currentItem) {
            CartManager.updateQuantity(pId, size, currentItem.quantity - 1);
            if (window.showToast) window.showToast('BAG QUANTITY UPDATED', 'cart');
          }
        });
      });

      // Quantity Increase (+) Event Listener
      itemsListContainer.querySelectorAll('.btn-qty-plus').forEach(btn => {
        btn.addEventListener('click', () => {
          const pId = btn.dataset.id;
          const size = btn.dataset.size;
          const currentItem = CartManager.getItems().find(i => i.productId === pId && i.size === parseFloat(size));
          if (currentItem) {
            CartManager.updateQuantity(pId, size, currentItem.quantity + 1);
            if (window.showToast) window.showToast('BAG QUANTITY UPDATED', 'cart');
          }
        });
      });

      // Remove Item Event Listener
      itemsListContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const card = btn.closest('.cart-item-card');
          if (card) card.classList.add('removing');
          setTimeout(() => {
            CartManager.removeItem(btn.dataset.id, btn.dataset.size);
            if (window.showToast) window.showToast('REMOVED FROM BAG', 'error');
          }, 250);
        });
      });
    }

    // Update Summary Values
    const subtotal = CartManager.getSubtotal();
    const shipping = CartManager.getShipping();
    const total = CartManager.getTotal();

    const subtotalElem = document.getElementById('cart-subtotal-val');
    const shippingElem = document.getElementById('cart-shipping-val');
    const totalElem = document.getElementById('cart-total-val');

    if (subtotalElem) subtotalElem.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    if (shippingElem) shippingElem.textContent = 'FREE';
    if (totalElem) totalElem.textContent = `₹${total.toLocaleString('en-IN')}`;
  }

  // Subscribe to Cart Update Events
  window.addEventListener('sneakstore:cartUpdated', renderCartPage);

  // Initial Cart Page Render
  renderCartPage();
});
