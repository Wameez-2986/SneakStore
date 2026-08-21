/**
 * SNEAKSTORE Checkout Engine (js/checkout.js)
 * Handles cart loading from localStorage, real-time input formatting, strict validation,
 * order generation, cart clearing, and inline order confirmation toggle.
 */

document.addEventListener('DOMContentLoaded', () => {
  const cartItems = CartManager.getItems();

  const checkoutLayout = document.getElementById('checkout-layout');
  const checkoutHeaderBlock = document.getElementById('checkout-header-block');
  const mainWrapper = document.querySelector('.page-wrapper');
  const orderSuccessSec = document.getElementById('order-success');

  // 1. Check if cart is empty
  if (CartManager.isEmpty()) {
    if (checkoutLayout) checkoutLayout.style.display = 'none';

    if (mainWrapper && !orderSuccessSec.classList.contains('revealed')) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'empty-cart-view';
      emptyDiv.style.textAlign = 'center';
      emptyDiv.style.padding = '4rem 1rem';
      emptyDiv.innerHTML = `
        <div class="empty-cart-icon" style="font-size: 3rem; margin-bottom: 1rem;">🛒</div>
        <h2 class="heading-lg" style="margin-bottom: 0.75rem;">YOUR BAG IS CURRENTLY EMPTY</h2>
        <p class="text-secondary" style="margin-bottom: 2rem;">
          You must add items to your shopping bag before proceeding to checkout.
        </p>
        <a href="products.html" class="btn btn-primary">
          <span>GO TO SHOP</span>
        </a>
      `;
      mainWrapper.appendChild(emptyDiv);
    }
    return;
  }

  // 2. Render Sidebar Order Summary
  const subtotalElem = document.getElementById('checkout-subtotal');
  const shippingElem = document.getElementById('checkout-shipping');
  const totalElem = document.getElementById('checkout-total');
  const itemsListElem = document.getElementById('checkout-summary-items');

  const subtotal = CartManager.getSubtotal();
  const shipping = CartManager.getShipping();
  const total = CartManager.getTotal();

  if (subtotalElem) subtotalElem.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  if (shippingElem) shippingElem.textContent = 'FREE';
  if (totalElem) totalElem.textContent = `₹${total.toLocaleString('en-IN')}`;

  if (itemsListElem) {
    itemsListElem.innerHTML = cartItems.map(item => {
      const product = SNEAKSTORE_PRODUCTS.find(p => p.id === item.productId || p.code === item.productId) || {
        name: 'SNEAKSTORE SILHOUETTE',
        price: 6999,
        image: 'assets/images/products/velocity.webp'
      };

      const itemSubtotal = product.price * item.quantity;

      return `
        <div style="display: flex; gap: 0.75rem; margin-bottom: 1rem; align-items: center;">
          <img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; background: var(--bg-surface, #141820); border-radius: 4px; padding: 2px;" />
          <div style="flex: 1;">
            <div style="font-weight: 600; font-size: 0.85rem;">${product.name}</div>
            <div style="color: var(--text-muted, #64748b); font-size: 0.75rem; font-family: var(--font-mono, monospace);">SIZE US ${item.size} × ${item.quantity}</div>
          </div>
          <div class="mono" style="font-weight: 700; font-size: 0.9rem;">₹${itemSubtotal.toLocaleString('en-IN')}</div>
        </div>
      `;
    }).join('');
  }

  // 3. Real-Time Input Formatting & Live Card Synchronization
  const cardNumInput = document.getElementById('card-number-input');
  const cardNameInput = document.getElementById('card-name-input');
  const cardExpiryInput = document.getElementById('card-expiry-input');
  const cardCvvInput = document.getElementById('card-cvv-input');
  const phoneInput = document.getElementById('phone-input');
  const zipInput = document.getElementById('zip-input');

  const vCardNum = document.getElementById('vcard-number-text');
  const vCardName = document.getElementById('vcard-name-text');
  const vCardExpiry = document.getElementById('vcard-expiry-text');

  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 10);
    });
  }

  if (zipInput) {
    zipInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 6);
    });
  }

  if (cardNumInput) {
    cardNumInput.addEventListener('input', (e) => {
      let raw = e.target.value.replace(/\D/g, '').substring(0, 16);
      let formatted = raw.replace(/(.{4})/g, '$1 ').trim();
      e.target.value = formatted;

      if (vCardNum) {
        vCardNum.textContent = formatted || '•••• •••• •••• ••••';
      }
    });
  }

  if (cardNameInput) {
    cardNameInput.addEventListener('input', (e) => {
      if (vCardName) {
        vCardName.textContent = e.target.value.trim().toUpperCase() || 'VALUED CUSTOMER';
      }
    });
  }

  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
      let raw = e.target.value.replace(/\D/g, '').substring(0, 4);
      if (raw.length >= 3) {
        raw = raw.substring(0, 2) + '/' + raw.substring(2, 4);
      }
      e.target.value = raw;

      if (vCardExpiry) {
        vCardExpiry.textContent = raw || 'MM/YY';
      }
    });
  }

  if (cardCvvInput) {
    cardCvvInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
    });
  }

  // 4. Payment Method Selector Tabs
  const methodCards = document.querySelectorAll('.payment-method-card');
  const creditCardFormSec = document.getElementById('credit-card-form-section');
  const upiFormSec = document.getElementById('upi-form-section');
  const codFormSec = document.getElementById('cod-form-section');

  let activeMethod = 'card';

  methodCards.forEach(card => {
    card.addEventListener('click', () => {
      methodCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      activeMethod = card.getAttribute('data-method');

      if (creditCardFormSec) creditCardFormSec.style.display = activeMethod === 'card' ? 'block' : 'none';
      if (upiFormSec) upiFormSec.style.display = activeMethod === 'upi' ? 'block' : 'none';
      if (codFormSec) codFormSec.style.display = activeMethod === 'cod' ? 'block' : 'none';
    });
  });

  // 5. Form Submit & Inline Success Toggle
  const form = document.getElementById('checkout-payment-form');
  const processingModal = document.getElementById('processing-modal');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = document.getElementById('full-name-input');
      const email = document.getElementById('email-input');
      const phone = document.getElementById('phone-input');
      const address = document.getElementById('address-input');
      const city = document.getElementById('city-input');
      const state = document.getElementById('state-input');
      const zip = document.getElementById('zip-input');
      const terms = document.getElementById('terms-checkbox');

      let isValid = true;

      // Contact Validation
      if (!fullName || fullName.value.trim().length < 2) {
        if (fullName) fullName.classList.add('error');
        isValid = false;
      } else {
        if (fullName) fullName.classList.remove('error');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email.value.trim())) {
        if (email) email.classList.add('error');
        isValid = false;
      } else {
        if (email) email.classList.remove('error');
      }

      const rawPhone = phone ? phone.value.replace(/\D/g, '') : '';
      if (!phone || rawPhone.length !== 10) {
        if (phone) phone.classList.add('error');
        isValid = false;
      } else {
        if (phone) phone.classList.remove('error');
      }

      // Delivery Validation
      if (!address || address.value.trim().length < 5) {
        if (address) address.classList.add('error');
        isValid = false;
      } else {
        if (address) address.classList.remove('error');
      }

      if (!city || city.value.trim().length < 2) {
        if (city) city.classList.add('error');
        isValid = false;
      } else {
        if (city) city.classList.remove('error');
      }

      if (!state || state.value.trim().length < 2) {
        if (state) state.classList.add('error');
        isValid = false;
      } else {
        if (state) state.classList.remove('error');
      }

      const rawZip = zip ? zip.value.replace(/\D/g, '') : '';
      if (!zip || rawZip.length !== 6) {
        if (zip) zip.classList.add('error');
        isValid = false;
      } else {
        if (zip) zip.classList.remove('error');
      }

      // Method Specific Validation
      if (activeMethod === 'card') {
        const rawCard = cardNumInput ? cardNumInput.value.replace(/\D/g, '') : '';
        if (!cardNumInput || rawCard.length !== 16) {
          if (cardNumInput) cardNumInput.classList.add('error');
          isValid = false;
        } else {
          if (cardNumInput) cardNumInput.classList.remove('error');
        }

        if (!cardNameInput || cardNameInput.value.trim().length < 2) {
          if (cardNameInput) cardNameInput.classList.add('error');
          isValid = false;
        } else {
          if (cardNameInput) cardNameInput.classList.remove('error');
        }

        if (!cardExpiryInput || !/^\d{2}\/\d{2}$/.test(cardExpiryInput.value.trim())) {
          if (cardExpiryInput) cardExpiryInput.classList.add('error');
          isValid = false;
        } else {
          if (cardExpiryInput) cardExpiryInput.classList.remove('error');
        }

        const rawCvv = cardCvvInput ? cardCvvInput.value.replace(/\D/g, '') : '';
        if (!cardCvvInput || rawCvv.length !== 3) {
          if (cardCvvInput) cardCvvInput.classList.add('error');
          isValid = false;
        } else {
          if (cardCvvInput) cardCvvInput.classList.remove('error');
        }
      } else if (activeMethod === 'upi') {
        const upiInput = document.getElementById('upi-id-input');
        if (!upiInput || !upiInput.value.includes('@')) {
          if (upiInput) upiInput.classList.add('error');
          isValid = false;
        } else {
          if (upiInput) upiInput.classList.remove('error');
        }
      }

      // Terms Checkbox
      if (!terms || !terms.checked) {
        const termsErr = document.getElementById('terms-error');
        if (termsErr) termsErr.style.display = 'block';
        isValid = false;
      } else {
        const termsErr = document.getElementById('terms-error');
        if (termsErr) termsErr.style.display = 'none';
      }

      if (!isValid) {
        return;
      }

      // Show processing simulation overlay
      if (processingModal) {
        processingModal.classList.add('active');
      }

      // Complete checkout simulation
      setTimeout(() => {
        if (processingModal) {
          processingModal.classList.remove('active');
        }

        const orderId = 'SNK-' + Math.floor(100000 + Math.random() * 900000);
        const orderIdDisp = document.getElementById('order-id-display');
        if (orderIdDisp) orderIdDisp.textContent = `ORDER #${orderId}`;

        const receiptItemsList = document.getElementById('receipt-items-list');
        const receiptTotalVal = document.getElementById('receipt-total-val');

        if (receiptItemsList) {
          receiptItemsList.innerHTML = cartItems.map(item => {
            const product = SNEAKSTORE_PRODUCTS.find(p => p.id === item.productId || p.code === item.productId) || {
              name: 'SNEAKSTORE SILHOUETTE',
              price: 6999
            };
            return `
              <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.9rem;">
                <span>${product.name} (US ${item.size}) × ${item.quantity}</span>
                <span class="mono">₹${(product.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            `;
          }).join('');
        }

        if (receiptTotalVal) {
          receiptTotalVal.textContent = `₹${total.toLocaleString('en-IN')}`;
        }

        // Clear local storage cart
        CartManager.clearCart();

        // Hide checkout form and reveal order success section
        if (checkoutLayout) checkoutLayout.style.display = 'none';
        if (checkoutHeaderBlock) checkoutHeaderBlock.style.display = 'none';
        if (orderSuccessSec) {
          orderSuccessSec.removeAttribute('hidden');
          orderSuccessSec.classList.add('revealed');
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1800);
    });
  }
});
