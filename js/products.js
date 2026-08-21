/**
 * SNEAKSTORE Catalog Controller (js/products.js)
 * Responsible for rendering products, live keyword searching, category filtering,
 * price/name sorting, updating item counts, and routing to product.html?id=ID.
 * Strictly separated from shopping cart logic.
 */

document.addEventListener('DOMContentLoaded', () => {
  const gridContainer = document.getElementById('catalog-products-grid');
  const searchInput = document.getElementById('catalog-search-input');
  const sortSelect = document.getElementById('catalog-sort-select');
  const emptyState = document.getElementById('empty-catalog-state');
  const resetBtn = document.getElementById('reset-filters-btn');
  const emptyResetBtn = document.getElementById('empty-reset-btn');
  const resultsCountElem = document.getElementById('results-count-text');
  const loadingState = document.getElementById('catalog-loading-state');

  if (!gridContainer) return;

  // Filter & Search State
  let activeSearch = '';
  let activeCategory = 'ALL';
  let maxPrice = 12000;
  let currentSort = 'featured';

  // Read URL query parameter for category pre-selection
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  if (categoryParam) {
    activeCategory = categoryParam.toUpperCase();
    const radio = document.querySelector(`.category-radio[value="${activeCategory}"]`);
    if (radio) radio.checked = true;
  }

  // Filter & Sort Engine
  function applyFiltersAndSort() {
    if (loadingState) loadingState.style.display = 'block';

    setTimeout(() => {
      if (loadingState) loadingState.style.display = 'none';

      let filtered = SNEAKSTORE_PRODUCTS.filter(product => {
        // 1. Search matching by product name, product code, or category
        const searchLower = activeSearch.toLowerCase();
        const matchesSearch = !activeSearch || 
          product.name.toLowerCase().includes(searchLower) ||
          product.code.toLowerCase().includes(searchLower) ||
          product.category.toLowerCase().includes(searchLower) ||
          (product.shortDescription && product.shortDescription.toLowerCase().includes(searchLower));

        // 2. Category matching (ALL or exact category match)
        const matchesCategory = activeCategory === 'ALL' || 
          product.category.toUpperCase() === activeCategory;

        // 3. Price matching
        const matchesPrice = product.price <= maxPrice;

        return matchesSearch && matchesCategory && matchesPrice;
      });

      // Sorting Logic: Featured, Price Low -> High, Price High -> Low, Name A -> Z
      if (currentSort === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (currentSort === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (currentSort === 'name-az') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else if (currentSort === 'featured') {
        filtered.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      }

      // Render Results Output & Empty State
      if (filtered.length === 0) {
        gridContainer.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        if (resultsCountElem) resultsCountElem.textContent = '0 SILHOUETTES FOUND';
      } else {
        gridContainer.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';
        if (resultsCountElem) resultsCountElem.textContent = `${filtered.length} SILHOUETTES AVAILABLE`;
        gridContainer.innerHTML = filtered.map(product => createProductCardHTML(product)).join('');
        
        // Attach Card 3D Tilt Cursor Interaction
        initCardInteractions();
      }
    }, 100);
  }

  // Card Subtle Hover Lift Interactions
  function initCardInteractions() {
    const cards = gridContainer.querySelectorAll('.product-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -1.5;
        const rotateY = ((x - centerX) / centerX) * 1.5;

        card.style.transform = `translateY(-4px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  // Event Listeners
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      activeSearch = e.target.value.trim();
      applyFiltersAndSort();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFiltersAndSort();
    });
  }

  const categoryRadios = document.querySelectorAll('.category-radio');
  categoryRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        activeCategory = radio.value;
        applyFiltersAndSort();
      }
    });
  });

  const priceInput = document.getElementById('price-max-range');
  const priceDisplay = document.getElementById('price-max-display');
  if (priceInput) {
    priceInput.addEventListener('input', (e) => {
      maxPrice = parseInt(e.target.value, 10);
      if (priceDisplay) priceDisplay.textContent = `₹${maxPrice.toLocaleString('en-IN')}`;
      applyFiltersAndSort();
    });
  }

  function resetAll() {
    activeSearch = '';
    activeCategory = 'ALL';
    maxPrice = 12000;
    currentSort = 'featured';
    
    if (searchInput) searchInput.value = '';
    if (sortSelect) sortSelect.value = 'featured';
    if (priceInput) {
      priceInput.value = 12000;
      if (priceDisplay) priceDisplay.textContent = '₹12,000';
    }
    const allRadio = document.querySelector('.category-radio[value="ALL"]');
    if (allRadio) allRadio.checked = true;

    applyFiltersAndSort();
  }

  if (resetBtn) resetBtn.addEventListener('click', resetAll);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAll);

  // Initial Render Execution
  applyFiltersAndSort();
});
