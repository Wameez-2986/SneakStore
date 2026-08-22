/**
 * SNEAKSTORE Product Detail Controller (js/product.js)
 * Parses product ID from URL query string (product.html?id=PRODUCT_ID),
 * hydrates product details & local image visual stage, handles thumbnails,
 * size selection, quantity stepper, cart operations, and 3-column related items.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Read Product ID from URL query string
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'velocity';

  // 2. Find product in data.js
  const product = SNEAKSTORE_PRODUCTS.find(
    p => p.id.toLowerCase() === productId.toLowerCase() || p.code.toLowerCase() === productId.toLowerCase()
  ) || SNEAKSTORE_PRODUCTS[0];

  let selectedSize = null; // Requires explicit size selection
  let selectedQty = 1;

  // DOM Elements
  const breadcrumbName = document.getElementById('breadcrumb-product-name');
  const mainTitle = document.getElementById('product-main-title');
  const mainPrice = document.getElementById('product-main-price');
  const skuTag = document.getElementById('product-sku-tag');
  const colorwayText = document.getElementById('product-colorway-text');
  const descriptionText = document.getElementById('product-description');
  const stockTag = document.getElementById('product-stock-tag');
  const sizeGrid = document.getElementById('product-size-grid');
  const sizeErrorMsg = document.getElementById('size-error-msg');
  const specTableBody = document.getElementById('product-spec-table-body');
  const addToCartBtn = document.getElementById('add-to-cart-btn');

  // Format Price
  const formattedPrice = product.formattedPrice || `₹${product.price.toLocaleString('en-IN')}`;

  // 3. Hydrate Text & Metadata
  if (breadcrumbName) breadcrumbName.textContent = product.name;
  if (mainTitle) mainTitle.textContent = product.name;
  if (mainPrice) mainPrice.textContent = formattedPrice;
  if (skuTag) skuTag.textContent = `CODE // ${product.code} • ${product.category.toUpperCase()}`;
  if (colorwayText) colorwayText.textContent = Array.isArray(product.colors) ? product.colors[0] : (product.colorway || 'Void Cyan');
  if (descriptionText) descriptionText.textContent = product.description;

  if (stockTag) {
    stockTag.textContent = product.stock > 0 ? `✓ IN STOCK (${product.stock} UNITS)` : '✕ OUT OF STOCK';
  }
  // 4. Initialize Product Image Gallery
  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : (Array.isArray(product.gallery) && product.gallery.length > 0 ? product.gallery : [product.image]);

  let activeImageIndex = 0;

  const mainImgEl = document.getElementById('gallery-main-img');
  const mainViewportEl = document.getElementById('gallery-main-viewport');
  const thumbnailsContainerEl = document.getElementById('gallery-thumbnails');

  // Lightbox Modal Elements
  const lightboxModal = document.getElementById('gallery-lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');

  function updateMainImage(index) {
    if (index < 0 || index >= images.length) return;
    activeImageIndex = index;

    if (mainImgEl) {
      mainImgEl.classList.add('transitioning');
      setTimeout(() => {
        mainImgEl.src = images[activeImageIndex];
        mainImgEl.alt = `${product.name} - View ${activeImageIndex + 1}`;
        mainImgEl.classList.remove('transitioning');
      }, 120);
    }

    // Update active thumbnail state
    if (thumbnailsContainerEl) {
      const thumbs = thumbnailsContainerEl.querySelectorAll('.thumb-btn');
      thumbs.forEach((thumb, idx) => {
        if (idx === activeImageIndex) {
          thumb.classList.add('active');
          thumb.setAttribute('aria-selected', 'true');
        } else {
          thumb.classList.remove('active');
          thumb.setAttribute('aria-selected', 'false');
        }
      });
    }
  }

  // Render Thumbnails
  if (thumbnailsContainerEl && images.length > 0) {
    thumbnailsContainerEl.innerHTML = images.map((imgSrc, idx) => `
      <button type="button" class="thumb-btn ${idx === 0 ? 'active' : ''}" data-index="${idx}" aria-label="View product image ${idx + 1}" aria-selected="${idx === 0}">
        <img src="${imgSrc}" alt="${product.name} thumbnail ${idx + 1}" />
      </button>
    `).join('');

    thumbnailsContainerEl.querySelectorAll('.thumb-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index, 10);
        updateMainImage(idx);
      });
    });
  }

  // Initial Main Image Set
  if (mainImgEl && images.length > 0) {
    mainImgEl.src = images[0];
    mainImgEl.alt = `${product.name} - View 1`;
  }

  // Lightbox Modal Logic
  function openLightbox(index) {
    if (!lightboxModal || !lightboxImg) return;
    activeImageIndex = index;
    lightboxImg.src = images[activeImageIndex];
    lightboxImg.alt = `${product.name} - Fullscreen View ${activeImageIndex + 1}`;
    if (lightboxCaption) {
      lightboxCaption.textContent = `${product.name} (${activeImageIndex + 1} / ${images.length})`;
    }
    lightboxModal.classList.add('open');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('open');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function nextLightboxImg() {
    activeImageIndex = (activeImageIndex + 1) % images.length;
    if (lightboxImg) lightboxImg.src = images[activeImageIndex];
    if (lightboxCaption) {
      lightboxCaption.textContent = `${product.name} (${activeImageIndex + 1} / ${images.length})`;
    }
    updateMainImage(activeImageIndex);
  }

  function prevLightboxImg() {
    activeImageIndex = (activeImageIndex - 1 + images.length) % images.length;
    if (lightboxImg) lightboxImg.src = images[activeImageIndex];
    if (lightboxCaption) {
      lightboxCaption.textContent = `${product.name} (${activeImageIndex + 1} / ${images.length})`;
    }
    updateMainImage(activeImageIndex);
  }

  if (mainViewportEl) {
    mainViewportEl.addEventListener('click', () => openLightbox(activeImageIndex));
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prevLightboxImg();
    });
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nextLightboxImg();
    });
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal || e.target.classList.contains('lightbox-backdrop')) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightboxModal || !lightboxModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextLightboxImg();
    if (e.key === 'ArrowLeft') prevLightboxImg();
  });

  // 7. Render Size Selection Grid (Only one size selectable)
  if (sizeGrid) {
    const sizesList = product.sizes || [7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 12.0];
    sizeGrid.innerHTML = sizesList.map(size => `
      <button type="button" class="size-btn" data-size="${size}">
        ${size}
      </button>
    `).join('');

    sizeGrid.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sizeGrid.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSize = parseFloat(btn.dataset.size);
        if (sizeErrorMsg) sizeErrorMsg.style.display = 'none';
      });
    });
  }

  // 8. Quantity Stepper Controls (Minus, Counter, Plus)
  const stepperVal = document.getElementById('stepper-qty-val');
  const stepperMinus = document.getElementById('stepper-minus-btn');
  const stepperPlus = document.getElementById('stepper-plus-btn');

  if (stepperMinus) {
    stepperMinus.addEventListener('click', () => {
      if (selectedQty > 1) {
        selectedQty--;
        if (stepperVal) stepperVal.textContent = selectedQty;
      }
    });
  }

  if (stepperPlus) {
    stepperPlus.addEventListener('click', () => {
      if (selectedQty < (product.stock || 20)) {
        selectedQty++;
        if (stepperVal) stepperVal.textContent = selectedQty;
      }
    });
  }

  // 9. Add to Cart Handler (Requires Size Validation)
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      if (!selectedSize) {
        if (sizeErrorMsg) sizeErrorMsg.style.display = 'block';
        if (window.showToast) {
          window.showToast('PLEASE SELECT A US SIZE BEFORE ADDING TO BAG', 'error');
        }
        return;
      }

      if (window.CartState) {
        CartState.addItem(product.id, selectedSize, selectedQty);
      }

      if (window.showToast) {
        window.showToast(`ADDED ${product.name} (SIZE ${selectedSize}) TO BAG`, 'success');
      }

      addToCartBtn.innerHTML = `<span>✓ ADDED TO BAG</span>`;
      addToCartBtn.style.background = 'var(--success)';
      addToCartBtn.style.color = 'var(--void)';

      setTimeout(() => {
        addToCartBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          <span>ADD TO BAG // ₹${(product.price * selectedQty).toLocaleString('en-IN')}</span>
        `;
        addToCartBtn.style.background = '';
        addToCartBtn.style.color = '';
      }, 1800);
    });
  }

  // 10. Render Specifications Table
  if (specTableBody) {
    const specs = product.specifications || {
      UPPER: "Poly-Knit CyberWeave",
      MIDSOLE: "Nitrogen Response Foam",
      OUTSOLE: "Vector-Grip Tread",
      WEIGHT: "275g",
      DROP: "8mm",
      CATEGORY: product.category,
      ORIGIN: "Cyber-Lab"
    };

    specTableBody.innerHTML = Object.entries(specs).map(([key, val]) => `
      <tr>
        <th>${key}</th>
        <td>${val}</td>
      </tr>
    `).join('');
  }

  // 11. Render Related Products (Filter out current product, pick 3 other silhouettes)
  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const related = SNEAKSTORE_PRODUCTS.filter(p => p.id.toLowerCase() !== product.id.toLowerCase()).slice(0, 3);
    relatedGrid.innerHTML = related.map(p => createProductCardHTML(p)).join('');
  }
});
