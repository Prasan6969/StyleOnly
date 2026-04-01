const PRODUCT_CATALOG = [
  {
    id: "shirt-onyx-oxford",
    category: "shirt",
    name: "Onyx Oxford Shirt",
    price: 64,
    tone: "dark",
    image: "images/Tshirts/Premium%20Quality%20Cotton%20SOlid%20Shirt%20for%20men.jpg",
    description: "A clean, structured oxford with a matte black finish designed for sharp weekday styling and minimalist weekend layers.",
    material: "100% combed cotton oxford weave",
    fit: "Tailored fit",
    care: "Machine wash cold, reshape while damp",
    highlights: ["Breathable midweight fabric", "Reinforced collar stand", "Subtle tonal button placket"]
  },
  {
    id: "shirt-stone-resort",
    category: "shirt",
    name: "Stone Resort Shirt",
    price: 58,
    tone: "light",
    image: "images/Tshirts/Lining%20Polo%20Knitted%20T-shirt.jpg",
    description: "A relaxed resort shirt in a soft stone tone, cut to keep movement easy while staying polished for city heat.",
    material: "Linen-cotton blend",
    fit: "Relaxed fit",
    care: "Gentle cycle, low iron",
    highlights: ["Open collar silhouette", "Light drape for warm weather", "Soft-touch finish"]
  },
  {
    id: "shirt-frost-knit",
    category: "shirt",
    name: "Frost Knit Polo",
    price: 72,
    tone: "light",
    image: "images/Tshirts/Funky%20Tshirt.webp",
    description: "An elevated knit polo with clean texture and a cool frost tone made for smart-casual layering.",
    material: "Fine gauge cotton knit",
    fit: "Regular fit",
    care: "Hand wash recommended",
    highlights: ["Ribbed collar and cuffs", "Smooth premium handfeel", "Shape-retention knit build"]
  },
  {
    id: "shirt-slate-overshirt",
    category: "shirt",
    name: "Slate Utility Overshirt",
    price: 76,
    tone: "neutral",
    image: "images/Tshirts/Dark%20Grey%20Cotton%20T-Shirt.jpg",
    description: "A versatile slate overshirt that bridges shirt and jacket styling with utility-inspired details.",
    material: "Brushed cotton twill",
    fit: "Boxy fit",
    care: "Machine wash cold, hang dry",
    highlights: ["Layer-friendly silhouette", "Dual chest pockets", "Durable stitch construction"]
  },
  {
    id: "pants-sand-tailored",
    category: "pants",
    name: "Sand Tailored Trousers",
    price: 82,
    tone: "light",
    image: "images/pants/Cream%20Formal%20Pant.jpg",
    description: "Refined tailored trousers in soft sand with a flattering line that pairs effortlessly with dark tops.",
    material: "Stretch cotton suiting",
    fit: "Slim tapered fit",
    care: "Dry clean preferred",
    highlights: ["Crisp front crease", "Extended waistband tab", "Comfort stretch blend"]
  },
  {
    id: "pants-charcoal-taper",
    category: "pants",
    name: "Charcoal Taper Pants",
    price: 86,
    tone: "dark",
    image: "images/pants/Traveller%20Tech%20Pants.webp",
    description: "A modern tapered trouser in deep charcoal that anchors monochrome looks with subtle texture.",
    material: "Wool-touch technical blend",
    fit: "Tapered fit",
    care: "Machine wash cold, do not tumble",
    highlights: ["Structured drape", "Clean ankle taper", "Wrinkle-resistant finish"]
  },
  {
    id: "pants-oat-cargo",
    category: "pants",
    name: "Oatfield Cargo Pants",
    price: 79,
    tone: "light",
    image: "images/pants/cargo%20pants.avif",
    description: "Utility-inspired cargo pants in a muted oat tone built for everyday comfort and elevated street styling.",
    material: "Soft washed cotton canvas",
    fit: "Relaxed tapered fit",
    care: "Machine wash warm",
    highlights: ["Low-profile cargo pockets", "Adjustable cuff tabs", "Soft enzyme wash"]
  },
  {
    id: "pants-midnight-pleat",
    category: "pants",
    name: "Midnight Pleated Pants",
    price: 92,
    tone: "dark",
    image: "images/pants/Sky%20blue%20Baggy%20pant.jpg",
    description: "Deep midnight pleated trousers with fluid movement and a crisp drape tailored for statement minimalism.",
    material: "Viscose-wool blend",
    fit: "Wide tapered fit",
    care: "Dry clean only",
    highlights: ["Single front pleat", "Soft structured drape", "Premium internal finishing"]
  },
  {
    id: "shoes-ivory-runner",
    category: "shoes",
    name: "Ivory Motion Runner",
    price: 104,
    tone: "light",
    image: "images/Shoes/Caliber%20Shoes%20white%20casual%20sneakers.jpg",
    description: "A lightweight runner in warm ivory crafted for everyday movement with a refined, premium profile.",
    material: "Engineered mesh with rubber outsole",
    fit: "True to size",
    care: "Spot clean with soft brush",
    highlights: ["Cushioned heel support", "Breathable upper", "Minimal stitched panels"]
  },
  {
    id: "shoes-graphite-low",
    category: "shoes",
    name: "Graphite Low Sneakers",
    price: 112,
    tone: "dark",
    image: "images/Shoes/Men%20causal%20shoes.webp",
    description: "A low-profile sneaker in graphite with clean lines and grounded contrast for modern capsule wardrobes.",
    material: "Matte vegan leather upper",
    fit: "True to size",
    care: "Wipe clean with damp cloth",
    highlights: ["Minimalist sidewall", "Comfort insole", "Durable stitched cupsole"]
  },
  {
    id: "shoes-clay-derby",
    category: "shoes",
    name: "Clay Derby Hybrid",
    price: 124,
    tone: "neutral",
    image: "images/Shoes/foreign%20Trade%20Lace-up%20shoes.jpeg",
    description: "A smart hybrid derby in muted clay that blends formal structure with sneaker-level comfort.",
    material: "Polished leather blend",
    fit: "Regular fit",
    care: "Use neutral leather conditioner",
    highlights: ["Hybrid comfort sole", "Micro-padded collar", "Premium tonal laces"]
  },
  {
    id: "shoes-cloud-slipon",
    category: "shoes",
    name: "Cloud Slip-On",
    price: 96,
    tone: "light",
    image: "images/Shoes/Wozhidaose%20en%20shoes.jpg",
    description: "An easy slip-on in cloud grey with a lightweight build and clean shape for effortless daily wear.",
    material: "Stretch knit upper",
    fit: "Snug comfort fit",
    care: "Hand wash and air dry",
    highlights: ["No-lace entry", "Flexible outsole", "Soft rebound footbed"]
  }
];

const PRODUCT_MAP = PRODUCT_CATALOG.reduce((acc, product) => {
  acc[product.id] = product;
  return acc;
}, {});

const PRODUCT_CATEGORIES = ["all", "shirt", "pants", "shoes"];
