# SNEAKSTORE

> **BUILT FOR THE NEXT STEP.**  
> A premium futuristic sneaker ecommerce website built for performance footwear, streetwear fashion, and high-end interactive luxury technology.

---

## Overview

**SNEAKSTORE** is a multi-page web application designed and built as a frontend academic project. It presents a dark-luxury, cinematic online shopping platform for futuristic footwear. The application includes a full shopping journey—from interactive 3D hero exploration and catalog filtering to product detail selection, dynamic shopping bag management, checkout form validation, and simulated order confirmation.

---

## Features

- **Cinematic Full-Viewport Hero:** Integrated video backdrop, starfield particle overlay, oversized luxury typography, and smooth entrance micro-animations.
- **Dynamic Catalog Engine:** Real-time search by product name/code/category, category filtering (*Performance, Street, Utility, Lifestyle*), and price/name sorting.
- **Interactive 3D Sneaker Viewer:** Custom WebGL 3D model viewer with orbit controls, dark lighting, cyan rim highlights, soft shadows, auto-rotation, and 2D fallback handling.
- **Strict Size Selection & Validation:** Enforced US size selector with error handling and real-time toast notifications.
- **Stateful Shopping Bag (`CartManager`):** Deduplication of items by size, quantity stepper controls, free shipping logic, subtotal/tax calculations, and `localStorage` persistence under key `sneakstore_cart`.
- **Comprehensive Form Validation:** Full checkout validation (Name, Email, 10-digit Phone, 6-digit PIN, 16-digit Card Number with Luhn Check, Expiry MM/YY, CVV, and Terms Agreement).
- **Responsive Mobile Experience:** Fullscreen mobile menu with body scroll locking, touch-optimized layouts, and grid breakpoints.

---

## Pages

1. **Landing Page (`index.html`)**: Cinematic hero, current drop grid, technical feature highlights, brand statement, and collection showcase.
2. **Product Display Page (`products.html`)**: Product catalog with live search, category filter radio buttons, sorting dropdown, and 3D card tilt interactions.
3. **Product Detail Page (`product.html`)**: Dynamic detail renderer (`?id=`), WebGL 3D visualizer stage, image gallery thumbnail switcher, size selector grid, quantity stepper, specs table, and related items.
4. **Shopping Cart Page (`cart.html`)**: Line-item bag display (`sneakstore_cart` in `localStorage`), tactile quantity controls, remove animations, express shipping eligibility fill bar, and order summary.
5. **About Page (`about.html`)**: Editorial brand philosophy, design identity, engineering laboratory craftsmanship, and material construction story.
6. **Checkout & Payment Page (`checkout.html`)**: Contact, delivery, and payment sections with live credit card preview, real-time input formatting, strict validation, and inline order confirmation receipt state (`#order-success`).

---

## Technologies

- **Core Structure:** Semantic HTML5
- **Styling & Theme:** Custom CSS3 (CSS Variables, Flexbox, CSS Grid, Glassmorphism, Animations)
- **Typography:** Playfair Display, Plus Jakarta Sans, IBM Plex Mono (Google Fonts)
- **Logic & State:** Vanilla JavaScript (ES6+)
- **3D WebGL Graphics:** Three.js & GLTFLoader
- **Persistence:** Browser `localStorage`




## Cart System

The cart engine (`js/cart.js`) manages client-side state using browser `localStorage` (`sneakstore_cart`):

- **Item Structure:** `{ productId: string, size: number, quantity: number }`
- **Deduplication:** Adding the exact same product ID and US size increments item quantity instead of duplicating line items.
- **Minimum Quantity:** Enforces a minimum quantity of `1` (decrementing below `1` removes the item).
- **Free Shipping:** All orders qualify for free express shipping.
- **Event Broadcasting:** Dispatches custom event `sneakstore:cartUpdated` to sync header bag counters across windows and tabs.

## 3D Experience

SNEAKSTORE incorporates subtle WebGL 3D rendering and CSS 3D transforms:

- **Interactive 3D Stage:** Built with Three.js (`js/viewer3d.js`), featuring ambient lighting, directional key light with soft shadows, electric cyan point rim light (`0x63E6FF`), and idle rotation.
- **Card Tilt Effect:** Cursor position calculations apply smooth, restrained `perspective(1000px) rotateX()` and `rotateY()` (max ±5°) with a moving radial cursor light glow.
- **Accessibility & Mobile Handling:** Mouse parallax and tilt interactions automatically disable on touch devices or when `@media (prefers-reduced-motion: reduce)` is enabled.

## Author

**Syed Wameez Ahmed**  
Academic Web Development Project — SNEAKSTORE
