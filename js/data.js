/**
 * SNEAKSTORE Product Catalog Data (js/data.js)
 * Brand Tagline: BUILT FOR THE NEXT STEP.
 * Original high-performance fictional sneaker catalog.
 */

const SNEAKSTORE_PRODUCTS = [
  {
    id: "velocity",
    code: "SK-V01",
    name: "SNEAKSTORE VELOCITY",
    price: 6999,
    formattedPrice: "₹6,999",
    category: "Performance",
    badge: "NEW DROP",
    shortDescription: "Ultra-responsive kinetic runner engineered for explosive speed and energy return.",
    description: "SNEAKSTORE VELOCITY represents the peak of kinetic footwear engineering. Featuring a bio-responsive cyberweave upper paired with nitrogen-injected midsole foam, it delivers 94% kinetic energy return on every heel-to-toe transition.",
    image: "assets/images/products/velocity.webp",
    images: [
      "assets/images/products/velocity-1.webp",
      "assets/images/products/velocity-2.webp",
      "assets/images/products/velocity-3.jpg"
    ],
    colors: ["Void Cyan / Carbon Black", "Ghost Grey"],
    sizes: [7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 12.0],
    stock: 14,
    materials: {
      upper: "Poly-Knit CyberWeave",
      midsole: "Nitrogen-Injected Response Foam",
      outsole: "Vector-Grip High Torque Rubber"
    },
    specifications: {
      UPPER: "Poly-Knit CyberWeave",
      MIDSOLE: "Response Foam™ Nitrogen Injection",
      OUTSOLE: "Vector-Grip Rubber Matrix",
      WEIGHT: "275g",
      DROP: "8mm",
      CATEGORY: "Performance",
      ORIGIN: "Cyber-Lab Tokyo"
    },
    features: [
      "94% kinetic energy return nitrogen midsole",
      "Thermally adaptive breathability mesh",
      "GlideStrut torsional carbon fiber plate",
      "Reflective photonic night-visibility trim"
    ],
    isNew: true,
    isFeatured: true
  },
  {
    id: "aero",
    code: "SK-A02",
    name: "SNEAKSTORE AERO",
    price: 7499,
    formattedPrice: "₹7,499",
    category: "Performance",
    badge: "HYPER-LIGHT",
    shortDescription: "Featherweight marathon platform designed for frictionless distance speed.",
    description: "Built for long-distance marathon endurance and zero drag. SNEAKSTORE AERO combines a monofilament matrix upper with dual carbon spring plates that stabilize every stride while reducing muscular fatigue.",
    image: "assets/images/products/aero.webp",
    images: [
      "assets/images/products/aero-1.webp",
      "assets/images/products/aero-2.webp",
      "assets/images/products/aero-3.jpg"
    ],
    colors: ["Carbon Black / Ice Cyan", "Obsidian"],
    sizes: [7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0],
    stock: 9,
    materials: {
      upper: "Monofilament Aeromesh",
      midsole: "AeroFloat EVA Hybrid",
      outsole: "Micro-Pore Compound Rubber"
    },
    specifications: {
      UPPER: "Monofilament Aeromesh",
      MIDSOLE: "AeroFloat™ Dual Carbon Plate",
      OUTSOLE: "Micro-Pore Friction Compound",
      WEIGHT: "245g",
      DROP: "6mm",
      CATEGORY: "Performance",
      ORIGIN: "Berlin Aerodynamics Lab"
    },
    features: [
      "Sub-250g ultra-lightweight construction",
      "Hydrophobic friction-resistant synthetic upper",
      "Dual carbon propulsion plate",
      "Anatomical heel lock cup"
    ],
    isNew: true,
    isFeatured: true
  },
  {
    id: "terrain",
    code: "SK-T03",
    name: "SNEAKSTORE TERRAIN",
    price: 8499,
    formattedPrice: "₹8,499",
    category: "Utility",
    badge: "WEATHER-PROOF",
    shortDescription: "All-weather utility silhouette engineered with ballistic skin and multi-surface tread.",
    description: "Designed to conquer unpredictable urban environments and rugged trail conditions. SNEAKSTORE TERRAIN features a waterproof liquid titanium membrane, speed wire lace locks, and deep multi-directional lug treads.",
    image: "assets/images/products/terrain.webp",
    images: [
      "assets/images/products/terrain-1.webp",
      "assets/images/products/terrain-2.webp",
      "assets/images/products/terrain-3.jpg"
    ],
    colors: ["Deep Carbon / Military Green", "Void Black"],
    sizes: [8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 12.0],
    stock: 11,
    materials: {
      upper: "Liquid Titanium Waterproof Membrane",
      midsole: "Pneumatic Impact Dampener",
      outsole: "Deep-Lug Lugged Traction Rubber"
    },
    specifications: {
      UPPER: "Liquid Titanium Membrane",
      MIDSOLE: "Pneumatic Cell Cushion",
      OUTSOLE: "4.5mm Lugged Grip Tread",
      WEIGHT: "320g",
      DROP: "10mm",
      CATEGORY: "Utility",
      ORIGIN: "Zurich Alpine Lab"
    },
    features: [
      "100% waterproof hydrophobic exterior",
      "Speed-wire lock lacing system",
      "Reinforced rubber toe cap protection",
      "Shock-absorbing pneumatic heel cell"
    ],
    isNew: false,
    isFeatured: true
  },
  {
    id: "shift",
    code: "SK-S04",
    name: "SNEAKSTORE SHIFT",
    price: 6499,
    formattedPrice: "₹6,499",
    category: "Lifestyle",
    badge: "EVERYDAY LUX",
    shortDescription: "Minimalist luxury sneaker combining haute-couture lines with all-day comfort.",
    description: "The ideal daily driver for modern lifestyle movement. SNEAKSTORE SHIFT fuses supple full-grain synthetic leather with a minimalist silhouette, plush memory foam insoles, and subtle electric blue stitch accents.",
    image: "assets/images/products/shift.webp",
    images: [
      "assets/images/products/shift-1.webp",
      "assets/images/products/shift-2.webp",
      "assets/images/products/shift-3.jpg"
    ],
    colors: ["Surface Grey / White", "Pure Carbon"],
    sizes: [7.0, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0],
    stock: 18,
    materials: {
      upper: "Embossed Synthetic Leather & Suede",
      midsole: "Plush EVA Comfort Core",
      outsole: "Non-Marking Cupsole Rubber"
    },
    specifications: {
      UPPER: "Embossed Synthetic Leather",
      MIDSOLE: "EVA Memory Core",
      OUTSOLE: "Non-Marking Flat Cupsole",
      WEIGHT: "290g",
      DROP: "4mm",
      CATEGORY: "Lifestyle",
      ORIGIN: "Milan Atelier"
    },
    features: [
      "Plush memory foam sockliner",
      "Minimalist sleek silhouette design",
      "Stain-resistant coated synthetic upper",
      "Flexible natural motion cupsole"
    ],
    isNew: false,
    isFeatured: false
  },
  {
    id: "vector",
    code: "SK-V05",
    name: "SNEAKSTORE VECTOR",
    price: 7999,
    formattedPrice: "₹7,999",
    category: "Street",
    badge: "LIMITED DROP",
    shortDescription: "Cyber-streetwear statement sneaker featuring photonic glow accents and chunky midsole.",
    description: "Designed for high-impact urban streetwear styling. SNEAKSTORE VECTOR features an exaggerated sculpted midsole, 3D printed lattice heel overlays, and photonic reflective striping that turns heads after dark.",
    image: "assets/images/products/vector.webp",
    images: [
      "assets/images/products/vector-1.webp",
      "assets/images/products/vector-2.webp",
      "assets/images/products/vector-3.jpg"
    ],
    colors: ["Photonic Cyan / Void Black", "Stealth Grey"],
    sizes: [7.5, 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 12.0],
    stock: 6,
    materials: {
      upper: "3D Mesh & Photonic Piping",
      midsole: "Sculpted Lattice Polymer",
      outsole: "Abrasion-Resistant Rubber"
    },
    specifications: {
      UPPER: "3D Mesh & Photonic Piping",
      MIDSOLE: "Sculpted Lattice Polymer",
      OUTSOLE: "High-Abrasion Street Tread",
      WEIGHT: "315g",
      DROP: "8mm",
      CATEGORY: "Street",
      ORIGIN: "Neo Tokyo Lab"
    },
    features: [
      "Photonic dark-glow reflective piping",
      "3D printed directional lattice heel",
      "Exaggerated sculpted street geometry",
      "Padded collar & speed lace loop"
    ],
    isNew: true,
    isFeatured: true
  },
  {
    id: "titan",
    code: "SK-T06",
    name: "SNEAKSTORE TITAN",
    price: 9499,
    formattedPrice: "₹9,499",
    category: "Utility",
    badge: "LAB FLAGSHIP",
    shortDescription: "Flagship technical titan equipped with titanium cage and custom air suspension.",
    description: "The pinnacle SNEAKSTORE flagship silhouette. Built with a structural titanium exoskeleton cage, dual nitrogen cushion chambers, and serialized lab authenticity badge.",
    image: "assets/images/products/titan.webp",
    images: [
      "assets/images/products/titan-1.webp",
      "assets/images/products/titan-2.webp",
      "assets/images/products/titan-3.jpg"
    ],
    colors: ["Titanium Silver / Electric Blue", "Carbon Void"],
    sizes: [8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 12.0],
    stock: 4,
    materials: {
      upper: "Titanium Exoskeleton Cage & Ballistic Mesh",
      midsole: "Dual Nitrogen Chamber Cushion",
      outsole: "Heavy-Duty Compound Grip Rubber"
    },
    specifications: {
      UPPER: "Titanium Exoskeleton Cage",
      MIDSOLE: "Dual Nitrogen Air Suspension",
      OUTSOLE: "Heavy-Duty All-Terrain Rubber",
      WEIGHT: "340g",
      DROP: "10mm",
      CATEGORY: "Utility",
      ORIGIN: "Flagship Apex Lab"
    },
    features: [
      "Structural titanium heel & midfoot cage",
      "Dual nitrogen-injected cushion chambers",
      "Serialized lab collector numbering",
      "Heavy-duty multi-surface grip matrix"
    ],
    isNew: true,
    isFeatured: true
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SNEAKSTORE_PRODUCTS };
}
