/**
 * SNEAKSTORE Shared Components Engine (js/components.js)
 * Reusable Vanilla JS UI components: Header, Navigation, Mobile Menu,
 * Footer, Dynamic Cart Counter, Scroll Reveal Observer, Page Transitions, and Toast Notifications.
 */

// --------------------------------------------------------------------------
// 1. Toast Notification System
// --------------------------------------------------------------------------
window.showToast = function(message, type = 'accent') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    accent: '✦',
    success: '✓',
    error: '⚠',
    cart: '🛒'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || '✦'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3200);
};

// --------------------------------------------------------------------------
// 2. Header, Desktop Navigation & Dynamic Cart Count
// --------------------------------------------------------------------------
function renderHeader(activePage = '') {
  const headerElem = document.getElementById('main-header');
  if (!headerElem) return;

  const count = window.CartState ? CartState.getTotalCount() : 0;

  headerElem.className = 'site-header';
  headerElem.innerHTML = `
    <div class="container header-container">
      <a href="index.html" class="brand-logo" aria-label="SNEAKSTORE Homepage">
        <span class="logo-icon"></span>
        <span>SNEAKSTORE</span>
      </a>

      <nav class="nav-links" aria-label="Main Navigation">
        <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">HOME</a>
        <a href="products.html" class="nav-link ${activePage === 'products' ? 'active' : ''}">SHOP</a>
        <a href="about.html" class="nav-link ${activePage === 'about' ? 'active' : ''}">ABOUT</a>
        <a href="cart.html" class="nav-link ${activePage === 'cart' ? 'active' : ''}">BAG <span class="cart-count-badge" style="display: ${count > 0 ? 'inline-flex' : 'none'}">${count}</span></a>
      </nav>

      <div class="header-actions">
        <a href="cart.html" class="cart-icon-btn" aria-label="Shopping Bag">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          <span class="cart-count-badge" style="display: ${count > 0 ? 'flex' : 'none'}">${count}</span>
        </a>

        <button id="mobile-toggle-btn" class="mobile-menu-toggle" aria-label="Toggle Mobile Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <!-- Animated Mobile Navigation Drawer -->
    <div id="mobile-drawer" class="mobile-nav-drawer" aria-label="Mobile Navigation">
      <a href="index.html" class="mobile-nav-link ${activePage === 'home' ? 'active' : ''}">HOME</a>
      <a href="products.html" class="mobile-nav-link ${activePage === 'products' ? 'active' : ''}">SHOP</a>
      <a href="about.html" class="mobile-nav-link ${activePage === 'about' ? 'active' : ''}">ABOUT</a>
      <a href="cart.html" class="mobile-nav-link ${activePage === 'cart' ? 'active' : ''}">BAG</a>
    </div>
  `;

  // Attach Scroll Header Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      headerElem.classList.add('scrolled');
    } else {
      headerElem.classList.remove('scrolled');
    }
  });

  // Init Animated Mobile Navigation
  initMobileMenu();
}

// --------------------------------------------------------------------------
// 3. Mobile Navigation Controller (Body Scroll Lock & Escape key listener)
// --------------------------------------------------------------------------
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !drawer) return;

  function openMenu() {
    drawer.classList.add('open');
    toggleBtn.classList.add('active');
    document.body.style.overflow = 'hidden'; // Body Scroll Lock
  }

  function closeMenu() {
    drawer.classList.remove('open');
    toggleBtn.classList.remove('active');
    document.body.style.overflow = ''; // Unlock Scroll
  }

  toggleBtn.addEventListener('click', () => {
    if (drawer.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close when clicking any navigation link
  drawer.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close when pressing Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu();
    }
  });
}

// --------------------------------------------------------------------------
// 4. Footer Component Renderer
// --------------------------------------------------------------------------
function renderFooter() {
  const footerElem = document.getElementById('main-footer');
  if (!footerElem) return;

  footerElem.className = 'site-footer';
  footerElem.innerHTML = `
    <div class="footer-container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="index.html" class="brand-logo" aria-label="SNEAKSTORE Homepage">
            <span class="logo-icon"></span>
            <span>SNEAKSTORE</span>
          </a>
          <p class="brand-tagline">BUILT FOR THE NEXT STEP.</p>
          <p class="brand-desc">
            Precision aerodynamic modeling and zero-gravity dampening.
          </p>
        </div>

        <div>
          <h3 class="footer-heading">NAVIGATION</h3>
          <div class="footer-links">
            <a href="index.html">Home</a>
            <a href="products.html">Shop</a>
            <a href="about.html">About</a>
            <a href="cart.html">Bag</a>
          </div>
        </div>

        <div>
          <h3 class="footer-heading">COLLECTIONS</h3>
          <div class="footer-links">
            <a href="products.html?category=PERFORMANCE">Performance</a>
            <a href="products.html?category=STREET">Street</a>
            <a href="products.html?category=UTILITY">Utility</a>
            <a href="products.html?category=LIFESTYLE">Lifestyle</a>
          </div>
        </div>

        <div>
          <h3 class="footer-heading">CLIENT SERVICE</h3>
          <div class="footer-links">
            <a href="cart.html">Shopping Bag</a>
            <a href="checkout.html">Checkout</a>
            <span class="footer-non-link">Help</span>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-bottom-left">
          <span>© 2026 SNEAKSTORE. All rights reserved.</span>
          <span class="footer-academic">Academic Project.</span>
        </div>
        <div class="footer-bottom-right">
          <span>Built for the next step.</span>
        </div>
      </div>
    </div>
  `;
}

// --------------------------------------------------------------------------
// 5. Scroll Reveal Controller (IntersectionObserver)
// --------------------------------------------------------------------------
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal, .feature-card, .product-card, .tech-banner-image-wrapper');
  if (revealElements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

// --------------------------------------------------------------------------
// 6. Page Transition Overlay Controller
// --------------------------------------------------------------------------
function initPageTransitions() {
  let transitionOverlay = document.querySelector('.page-transition-overlay');
  if (!transitionOverlay) {
    transitionOverlay = document.createElement('div');
    transitionOverlay.className = 'page-transition-overlay';
    document.body.appendChild(transitionOverlay);
  }

  // Intercept internal page link clicks for smooth fade
  document.querySelectorAll('a[href^="index.html"], a[href^="products.html"], a[href^="product.html"], a[href^="cart.html"], a[href^="about.html"], a[href^="checkout.html"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetUrl = anchor.getAttribute('href');
      if (targetUrl && !targetUrl.startsWith('#') && targetUrl !== window.location.pathname) {
        e.preventDefault();
        transitionOverlay.classList.add('active');
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 250);
      }
    });
  });
}

// --------------------------------------------------------------------------
// 7. Product Card Generator Helper
// --------------------------------------------------------------------------
function createProductCardHTML(product) {
  const formattedPrice = product.formattedPrice || `₹${product.price.toLocaleString('en-IN')}`;
  const descriptionText = product.shortDescription || (product.specifications ? product.specifications.MIDSOLE : 'Technical performance silhouette.');
  return `
    <article class="product-card">
      <div class="product-image-box">
        ${product.badge ? `<span class="product-tag">${product.badge}</span>` : ''}
        <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy" />
      </div>
      <div class="product-details">
        <span class="product-category">${product.category} // ${product.code}</span>
        <h3 class="product-title">
          <a href="product.html?id=${product.id}">${product.name}</a>
        </h3>
        <p class="product-description">${descriptionText}</p>
        <div class="product-footer">
          <span class="product-price">${formattedPrice}</span>
          <a href="product.html?id=${product.id}" class="quick-view-btn">VIEW PRODUCT</a>
        </div>
      </div>
    </article>
  `;
}

// Auto-initialize components on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  // Determine active nav page from URL
  const path = window.location.pathname;
  let activePage = 'home';
  if (path.includes('products.html') || path.includes('product.html')) activePage = 'products';
  if (path.includes('cart.html')) activePage = 'cart';

  renderHeader(activePage);
  renderFooter();
  initScrollReveal();
  initPageTransitions();
});
