# SNEAKSTORE — DESIGN SYSTEM SPECIFICATION

**Brand Name:** SNEAKSTORE  
**Tagline:** BUILT FOR THE NEXT STEP.  
**Document Version:** 1.0.0 (Academic Web Engineering Specification)

---

## 1. Brand Overview
SNEAKSTORE is an elite, high-performance sneaker marketplace engineered at the intersection of luxury fashion, technical footwear, and digital innovation. The brand caters to discerning athletes, futuristic fashion collectors, and sneaker enthusiasts who demand hyper-engineered silhouettes that push physical and aesthetic boundaries. SNEAKSTORE treats footwear as wearable kinetic art, presenting products through cinematic visual storytelling, real-time WebGL 3D rendering, and precision digital interfaces.

---

## 2. Brand Personality
- **Cinematic & Futuristic:** Immersive, high-contrast, dark-mode digital experiences with intentional lighting and precise atmospheric energy.
- **Hyper-Technical:** Data-driven metadata displays, lab specifications, and precise engineering metrics presented with monospaced clarity.
- **Minimalist Luxury:** Uncluttered layouts, generous whitespace, sharp geometric forms, and high-end typography that let the product silhouettes speak for themselves.
- **Uncompromising Performance:** Athletic kinetic energy balanced with sophisticated haute-couture street aesthetics.

---

## 3. Design Philosophy
- **Form Follows Function & Speed:** User interfaces must be responsive, intuitive, and blisteringly fast. Visual flair never compromises usability or page performance.
- **Restrained Brilliance:** Neon accents (`#63E6FF`) are applied sparingly as purposeful indicators, glowing touchpoints, and subtle focal highlights—never as overwhelming noise.
- **Depth & Tactility:** Dark luxury surfaces are stratified into physical layers (Void -> Deep Black -> Carbon -> Surface) using subtle border outlines and soft ambient glows.
- **Precision Typography:** Three distinct typographic families work in harmony to separate brand narrative (Space Grotesk), functional reading (Inter), and technical data (IBM Plex Mono).

---

## 4. Visual Direction
- **Overall Aesthetic:** Dark Luxury, Cyber-Minimalist, Technical Haute-Couture, 3D-Oriented.
- **Atmosphere:** Deep void space illuminated by subtle electric cyan rim lights and soft glass reflections.
- **Mood:** Sophisticated, authoritative, high-tech, exclusive, and expensive.

---

## 5. Color System

### Primary Design Tokens

| Token Name | Hex Code | RGB Equivalent | Intended Purpose & Application |
| :--- | :--- | :--- | :--- |
| `--color-void` | `#050608` | `rgb(5, 6, 8)` | Base page background, canvas backdrop, deepest layer |
| `--color-black` | `#090C10` | `rgb(9, 12, 16)` | Primary section backgrounds, hero dark zones |
| `--color-carbon` | `#11161C` | `rgb(17, 22, 28)` | Elevated card surfaces, floating navbar, drawer backdrops |
| `--color-surface` | `#151B22` | `rgb(21, 27, 34)` | Form input fills, interactive button bases, hover states |
| `--color-text-primary` | `#F5F7FA` | `rgb(245, 247, 250)` | Primary headings, display text, high-contrast labels |
| `--color-text-secondary` | `#969EA8` | `rgb(150, 158, 168)` | Body text, descriptions, subheadings |
| `--color-text-muted` | `#5C6570` | `rgb(92, 101, 112)` | Inactive tab text, breadcrumbs, placeholder text, disabled UI |
| `--color-accent` | `#63E6FF` | `rgb(99, 230, 255)` | Primary call-to-action buttons, active borders, glowing accents |
| `--color-border` | `#242C35` | `rgb(36, 44, 53)` | Structural dividers, input outlines, card boundaries |
| `--color-success` | `#52D88A` | `rgb(82, 216, 138)` | Stock in-stock tags, order confirmation badges, successful checks |
| `--color-error` | `#FF5B67` | `rgb(255, 91, 103)` | Validation errors, out-of-stock indicators, alert banners |

---

## 6. Typography

### Font Families
- **Heading:** `Playfair Display` (Google Fonts) — Serif font for luxury headings.
- **Body:** `Plus Jakarta Sans` (Google Fonts) — Clean, highly legible modern sans-serif.
- **Technical:** `IBM Plex Mono` (Google Fonts) — Monospaced precision font for SKUs, specs, prices, and sizes.

### Type Scale & Hierarchy

| Type Role | Font Family | Size | Weight | Line Height | Letter Spacing | Case |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Header** | Playfair Display | `clamp(2.5rem, 6vw, 5rem)` | 700 | 1.05 | `-0.02em` | Uppercase |
| **Heading XL (H1)** | Playfair Display | `clamp(2.0rem, 4vw, 3.25rem)` | 700 | 1.10 | `-0.02em` | Uppercase |
| **Heading LG (H2)** | Playfair Display | `clamp(1.5rem, 3vw, 2.25rem)` | 700 | 1.20 | `-0.01em` | Uppercase |
| **Heading MD (H3)** | Playfair Display | `1.25rem` | 600 | 1.30 | `0.00em` | Normal / Upper |
| **Body Large** | Plus Jakarta Sans | `1.125rem` (18px) | 400 | 1.70 | `0.00em` | Normal |
| **Body Regular** | Plus Jakarta Sans | `0.95rem` (15.2px) | 400 | 1.60 | `0.00em` | Normal |
| **Technical Label** | IBM Plex Mono | `0.85rem` (13.6px) | 500 | 1.40 | `0.05em` | Uppercase |
| **Price Display** | IBM Plex Mono | `1.25rem - 2.25rem` | 700 | 1.00 | `0.02em` | Monospaced |

---

## 7. Spacing System
SNEAKSTORE employs an **8px base grid system** for consistent spatial rhythms across layouts and component internal padding.

- `--space-2xs`: `4px` (Tight badge padding, micro gaps)
- `--space-xs`: `8px` (Icon to text gap, input inner padding vertical)
- `--space-sm`: `16px` (Default gap between form fields, button horizontal padding)
- `--space-md`: `24px` (Card internal padding, grid column gap)
- `--space-lg`: `32px` (Section padding mobile, component margins)
- `--space-xl`: `48px` (Section spacing desktop)
- `--space-2xl`: `80px` (Major hero section padding, major page divides)

---

## 8. Grid System
- **12-Column Flexible Grid:** Used for desktop page layouts, feature banners, and product catalog grids.
- **Gutter Width:** `32px` (2rem) on Desktop, `24px` (1.5rem) on Tablet, `16px` (1rem) on Mobile.
- **Catalog Grid:** `repeat(auto-fill, minmax(280px, 1fr))` ensures smooth multi-column reflow without breakpoint jumping.

---

## 9. Container Widths
- **Max Container Width:** `1360px` (`--container-max`)
- **Reading / Form Container:** `720px` (Optimized line length for readability)
- **Modal Container:** `480px`
- **Padding Horizontal:** `1.5rem` (24px) baseline on all screens.

---

## 10. Border Radius
Restrained geometry to convey engineered precision. Excessive rounded shapes (capsules / pill cards) are strictly avoided.

- `--radius-xs`: `2px` (Badges, subtle tags)
- `--radius-sm`: `4px` (Buttons, form inputs, thumbnail cards)
- `--radius-md`: `8px` (Product cards, filter panels, summary boxes)
- `--radius-lg`: `16px` (Glass panels, 3D viewer stage, payment form card)
- `--radius-xl`: `24px` (Hero stage containers, key feature highlights)

---

## 11. Shadows
- **Card Base Shadow:** `0 10px 30px rgba(0, 0, 0, 0.6)`
- **Elevated Hover Shadow:** `0 20px 50px rgba(0, 0, 0, 0.8), 0 0 20px rgba(99, 230, 255, 0.2)`
- **Modal Overlay Shadow:** `0 25px 60px rgba(0, 0, 0, 0.95)`

---

## 12. Glow Effects
Glow effects simulate electric energy and futuristic rim lighting. They are strictly regulated to maintain luxury aesthetic integrity.

- **Subtle Glow (`--blue-glow`):** `0 0 15px rgba(99, 230, 255, 0.25)` — Applied on button hover, active filter checkbox, product card focus.
- **Intense Glow (`--blue-glow-intense`):** `0 0 30px rgba(99, 230, 255, 0.50)` — Applied on active 3D stage selection, checkout processing spinner.
- **Success Glow:** `0 0 15px rgba(82, 216, 138, 0.30)` — Order completion confirmation.
- **Error Glow:** `0 0 15px rgba(255, 91, 103, 0.30)` — Form validation error focus.

---

## 13. Glassmorphism
Tasteful frosted glass surfaces create tactile layering over dark backgrounds.

- **Background Fill:** `rgba(17, 22, 28, 0.75)` (`--color-carbon` with 75% opacity)
- **Backdrop Filter:** `blur(16px)`
- **Border Outline:** `1px solid rgba(99, 230, 255, 0.12)`
- **Application:** Sticky top header navbar, floating 3D stage badges, mobile nav drawer.

---

## 14. Buttons

### Primary CTA Button (`.btn-primary`)
- **Background:** `#63E6FF` (`--color-accent`)
- **Text Color:** `#050608` (`--color-void`), Space Grotesk 700 Uppercase.
- **Border Radius:** `4px`
- **Box Shadow:** `0 0 20px rgba(99, 230, 255, 0.25)`
- **Hover State:** Background shifts to `#3CD8FA`, shadow expands to `0 0 30px rgba(99, 230, 255, 0.5)`, `transform: translateY(-2px)`.

### Secondary Button (`.btn-secondary`)
- **Background:** `#11161C` (`--color-carbon`)
- **Text Color:** `#F5F7FA` (`--color-text-primary`)
- **Border:** `1px solid #242C35`
- **Hover State:** Border transitions to `#63E6FF`, text shifts to `#63E6FF`, `transform: translateY(-2px)`.

### Outline Button (`.btn-outline`)
- **Background:** Transparent
- **Text Color:** `#63E6FF`
- **Border:** `1px solid #63E6FF`
- **Hover State:** Background fills with `#63E6FF`, text shifts to `#050608`.

---

## 15. Product Cards
- **Container Base:** Background `#11161C`, border `1px solid #242C35`, border radius `8px`.
- **Image Stage:** Radial gradient background (`circle at center, #1C242F 0%, #090C10 100%`), height `280px`.
- **Hover Interaction:** Card translates up `6px`, border turns `#63E6FF`, subtle glow box-shadow appears, shoe image scales up `1.08x` with `-4deg` slight athletic rotation.
- **Metadata Area:** Category in IBM Plex Mono, title in Space Grotesk, price in IBM Plex Mono 700.

---

## 16. Navigation
- **Header Height:** `80px` fixed.
- **Background:** Frosted glass (`rgba(17, 22, 28, 0.75)` with `blur(16px)`).
- **Logo:** `SNEAKSTORE` brand wordmark paired with geometric polygon logo mark (`clip-path: polygon(20% 0%, 100% 0%, 80% 100%, 0% 100%)`).
- **Cart Badge Counter:** Electric cyan circle (`#63E6FF`) with void black count text, pulsing on count increment.
- **Mobile Menu Drawer:** Full slide-over panel from right on screens `< 992px`.

---

## 17. Footer
- **Background:** `#090C10` (`--color-black`) with top border `1px solid #242C35`.
- **Layout:** 4-column desktop layout (Brand & Tagline, Navigation, Technology, Store Info).
- **Copyright Bar:** Monospaced legal disclosure, copyright 2026, and academic project designation.

---

## 18. Form Components
- **Form Labels:** Space Grotesk 600, uppercase, `0.85rem`, color `#969EA8`.
- **Inputs (`.form-input`):** Background `#151B22`, border `1px solid #242C35`, text color `#F5F7FA`, border-radius `4px`, padding `0.85rem 1rem`.
- **Focus State:** Border changes to `#63E6FF` with `0 0 12px rgba(99, 230, 255, 0.25)` glow ring.

---

## 19. Input States
- **Default:** Border `#242C35`, background `#151B22`.
- **Hover:** Border `#34404E`.
- **Focus:** Border `#63E6FF`, glow ring active.
- **Filled:** Text in `#F5F7FA`.
- **Disabled:** Opacity `0.4`, `cursor: not-allowed`.

---

## 20. Error States
- **Trigger:** Invalid input value or empty required field on form submit.
- **Input Border:** Swaps to `#FF5B67` (`--color-error`) with `0 0 10px rgba(255, 91, 103, 0.3)` glow.
- **Inline Error Text:** Small IBM Plex Mono text (`0.8rem`) rendered directly below input in `#FF5B67`.

---

## 21. Success States
- **Trigger:** Validated size selection, stock confirmation, order completed.
- **Badge Fill:** `rgba(82, 216, 138, 0.10)`, border `1px solid #52D88A`, text `#52D88A`.

---

## 22. Product Detail Components
- **3D Interactive Stage:** WebGL Canvas (`520px` height) with radial background, live Three.js orbit controls, particle background ring, drag-rotate overlay hint badge.
- **Thumbnail Gallery:** Row of 70x70px clickable thumbnail preview buttons.
- **Size Grid Selector:** Monospaced US size buttons (7.0 - 12.0). Selected size button fills with `#63E6FF` and void black text.
- **Quantity Stepper:** Stepper box with minus/plus triggers and centered monospaced counter.
- **Technical Specification Table:** Bordered table with uppercase spec headers and cyan monospaced values.

---

## 23. Cart Components
- **Cart Line Item Card:** Grid layout (image box -> title & size metadata -> quantity stepper -> line total & remove button).
- **Free Shipping Progress Bar:** Dual-layer progress bar calculating threshold towards $500 free express shipping eligibility.
- **Order Summary Box:** Carbon panel calculating subtotal, 8% tax, shipping fee, grand total, and promo code redemption.

---

## 24. Checkout Components
- **Virtual Credit Card Display:** 3D styled card (`380px x 220px`) with gold gradient chip, live formatted card number (`4532 8910 1112 1314`), cardholder name sync, and expiration.
- **Payment Method Selector:** 3-tab selector (Credit Card, Cyber Pay, Express COD) with active electric blue border.
- **Order Processing Modal:** Full-screen backdrop with central glowing spinner modal card.

---

## 25. Responsive Breakpoints

| Breakpoint | Target Device | Layout Adjustments |
| :--- | :--- | :--- |
| **`> 1200px`** | Large Desktop | Full 12-column grid, 3D stage fixed sticky, side-by-side catalog layout |
| **`992px - 1199px`** | Desktop / Laptop | Catalog sidebar collapses to top filter accordion, 2-column detail grid |
| **`768px - 991px`** | Tablet | Header links hide into hamburger drawer, product grid 2-column |
| **`< 767px`** | Mobile | Product grid 1-column, detail page stacks 3D stage above buy box, cart cards stack vertically |

---

## 26. Animation Principles
- **Timing Functions:** Fast interactions use `cubic-bezier(0.16, 1, 0.3, 1)`, modal spring uses `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- **Duration:** Micro-interactions `200ms`, card hover transforms `400ms`, page transitions `500ms`.
- **Restraint:** Animations must feel expensive, heavy, smooth, and mechanical. No frantic or jittery motion.

---

## 27. 3D Interaction Principles
- **Idle Float Motion:** Continuous, gentle sinusoidal floating on Y-axis (`Math.sin(Date.now() * 0.002) * 0.15`) and slow idle Y-rotation (`0.005 rad/frame`).
- **Mouse & Touch Drag:** Smooth rotational inertia responding to X/Y cursor drag delta.
- **Lighting Setup:** 3-point lighting consisting of soft ambient base (`1.2`), directional rim light (`1.5`), and electric cyan point light (`3.0`).

---

## 28. Accessibility
- **Color Contrast:** High contrast text (`#F5F7FA` on `#050608` yields 18.5:1 ratio, exceeding WCAG AAA standard).
- **Focus Indicators:** Interactive buttons and inputs present visible `#63E6FF` focus rings.
- **Keyboard Navigation:** All interactive elements support standard keyboard tab stops and Enter/Space triggers.

---

## 29. Image Treatment
- **Backgrounds:** Product photos are rendered against dark radial gradient stages (`#1C242F` center to `#090C10` edge).
- **Lighting in Images:** High-contrast studio lighting with rim cyan highlights.
- **Hover Micro-effect:** Subtle `1.08x` scale with `-4deg` tilt.

---

## 30. Video Treatment
- **Hero Video Background:** Dark-filtered video overlay with `35%` opacity, high contrast, and canvas starfield overlay.
- **Playback:** Autoplay, muted, loop, inline execution without playback controls visible.

---

## 31. Do's and Don'ts

### DO:
- **DO** maintain strict dark void luxury color hierarchy (`#050608` base).
- **DO** use monospaced typography (`IBM Plex Mono`) for all numbers, prices, SKUs, and tech specifications.
- **DO** apply electric cyan (`#63E6FF`) sparingly as a precise accent and functional focus indicator.
- **DO** keep card corners sleek (`4px` - `8px` radius).
- **DO** ensure all cart calculations, size selections, and form validations are fast and responsive.

### DON'T:
- **DON'T** use bright white page backgrounds or non-curated neon colors (e.g. plain red, lime green, bright yellow).
- **DON'T** use excessive rounded pill shapes or cheap glassmorphism blur effects that obscure text legibility.
- **DON'T** clutter the UI with frantic keyframe animations or slow, lagging JavaScript loops.
- **DON'T** copy branding, text, or layouts from existing reference templates or commercial sites.
- **DON'T** use unstyled default browser form inputs or scrollbars.
