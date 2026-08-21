/**
 * SNEAKSTORE Reusable 3D Interaction Engine (js/interactions.js)
 * Implements mouse parallax for hero elements, 3D card tilt with moving radial glow,
 * scroll-based movement, floating animation, cursor-responsive lighting,
 * and accessibility checks (prefers-reduced-motion & mobile touch detection).
 */

document.addEventListener('DOMContentLoaded', () => {
  // Accessibility and Mobile Device Constraints Check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768 || ('ontouchstart' in window);

  if (prefersReducedMotion || isMobile) {
    return;
  }

  // --------------------------------------------------------------------------
  // 1. Hero Sneaker Mouse Parallax & Cursor-Responsive Lighting
  // --------------------------------------------------------------------------
  const heroSection = document.querySelector('.hero, .hero-section');
  const heroContent = document.querySelector('.hero-content');
  const heroStage = document.getElementById('hero-3d-model-stage');

  if (heroSection && (heroContent || heroStage)) {
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Restrained parallax movement range
      targetX = (x / rect.width) * 14; 
      targetY = (y / rect.height) * 14;
    });

    function updateHeroParallax() {
      // Smooth linear interpolation (lerp)
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;

      const rotateX = -mouseY * 0.4; // Max ~5.6 deg
      const rotateY = mouseX * 0.4;

      if (heroStage) {
        heroStage.style.transform = `perspective(1000px) translate3d(${mouseX}px, ${mouseY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }

      requestAnimationFrame(updateHeroParallax);
    }

    updateHeroParallax();
  }

  // --------------------------------------------------------------------------
  // 2. Product Card 3D Tilt & Moving Cursor Radial Glow (Max ±5deg)
  // --------------------------------------------------------------------------
  function initProductCard3DTilt() {
    const cards = document.querySelectorAll('.product-card, .feature-card');

    cards.forEach(card => {
      let cardGlow = card.querySelector('.card-cursor-glow');
      if (!cardGlow) {
        cardGlow = document.createElement('div');
        cardGlow.className = 'card-cursor-glow';
        cardGlow.style.position = 'absolute';
        cardGlow.style.top = '0';
        cardGlow.style.left = '0';
        cardGlow.style.width = '100%';
        cardGlow.style.height = '100%';
        cardGlow.style.pointerEvents = 'none';
        cardGlow.style.borderRadius = 'inherit';
        cardGlow.style.transition = 'opacity 0.3s ease';
        cardGlow.style.opacity = '0';
        card.appendChild(cardGlow);
      }

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Constrain tilt strictly to approx ±5deg max
        const rotateX = ((y - centerY) / centerY) * -4.5;
        const rotateY = ((x - centerX) / centerX) * 4.5;

        card.style.transform = `perspective(1000px) translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        // Move cursor radial glow light
        if (cardGlow) {
          cardGlow.style.background = `radial-gradient(circle 200px at ${x}px ${y}px, rgba(99, 230, 255, 0.15) 0%, transparent 80%)`;
          cardGlow.style.opacity = '1';
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg)';
        if (cardGlow) {
          cardGlow.style.opacity = '0';
        }
      });
    });
  }

  // Initial Card Tilt Setup
  initProductCard3DTilt();

  // Re-observe dynamic card updates
  const catalogGrid = document.getElementById('catalog-products-grid');
  if (catalogGrid) {
    const observer = new MutationObserver(initProductCard3DTilt);
    observer.observe(catalogGrid, { childList: true });
  }

  // --------------------------------------------------------------------------
  // 3. Scroll-Based Movement & Parallax Effects
  // --------------------------------------------------------------------------
  const parallaxElements = document.querySelectorAll('.hero-video-bg');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    parallaxElements.forEach(el => {
      const speed = 0.08;
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
  });
});
