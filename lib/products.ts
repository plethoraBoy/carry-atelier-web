export type Colorway = { name: string; hex: string };

export type BagMaterialKind = "leather" | "weave" | "crochet" | "knit" | "canvas";
export type BagVariant = "tote" | "shoulder" | "crossbody" | "mini" | "woven" | "star" | "geometric" | "sculptural";

export type ProductCollection =
  | "Sculptural"
  | "Woven"
  | "Handcrafted"
  | "Everyday"
  | "Statement"
  | "Limited Edition";

/** Scalable product record — every bag carries its own presentation. */
export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  /** Collection family shown in discovery + breadcrumbs. */
  collection: ProductCollection;
  /** Carry format, e.g. "Shoulder bag". */
  category: string;
  price: number;
  compareAt?: number;
  badge?: string;
  description: string;
  story: string;
  dimensions: string;
  material: string;
  materialKind: BagMaterialKind;
  handleType: string;
  lining: string;
  weight: string;
  care: string;
  rating: number;
  reviews: number;
  colors: Colorway[];
  /** 3D silhouette used in every viewer for this piece. */
  variant: BagVariant;
  /** Per-product 3D presentation. Adding a bag = adding one config entry. */
  model?: ProductModelConfig;
  featured?: boolean;
  signature?: boolean;
  availability: "in-stock" | "made-to-order" | "limited";
  drop?: string;
  related?: string[];
  craftNotes: string[];
};

export type ProductModelConfig = {
  /** "procedural" = geometry built in code (hero pieces); "glb" = file in /public/models. */
  kind: "procedural" | "glb";
  /** GLB path when kind is "glb" (e.g. "/models/etoile-star.glb"). */
  modelUrl?: string;
  camera?: { position: [number, number, number]; target: [number, number, number]; fov?: number };
  autoRotate?: boolean;
};

/** GLB for the signature star bag (variant "star" products). */
export const STAR_BAG_MODEL_URL = "/models/etoile-star.glb";

const c = (name: string, hex: string): Colorway => ({ name, hex });
const ESPRESSO = c("Espresso", "#2c2622");
const AZURE = c("Azure", "#36628a");
const BONE = c("Bone", "#b09e88");
const OLIVE = c("Olive", "#484e38");
const OXBLOOD = c("Oxblood", "#602a26");
const SLATE = c("Slate", "#3a4048");
const COGNAC = c("Cognac", "#7e4e2e");
const OAT = c("Oat Woven", "#8a7a63");
const SAND = c("Sand Crochet", "#b39a72");
const CLAY = c("Terracotta", "#9a5a3c");
const IVORY = c("Ivory Knit", "#ddd3bf");
const CHARCOAL = c("Charcoal Weave", "#33302c");

export const PRODUCTS: Product[] = [
  {
    id: "CA-STAR-001",
    slug: "etoile-star-woven-bag",
    name: "Étoile Star Woven Bag",
    subtitle: "Our signature — a star in woven cloth",
    collection: "Sculptural",
    category: "Statement bag",
    price: 48500,
    badge: "Signature",
    description:
      "A sculptural star silhouette woven by hand from undyed textile strips. Folded points catch the light as it moves; a thick braided handle carries the weight comfortably on the wrist or elbow.",
    story:
      "Étoile began as a study of a single fold. Weavers layer, cross and tension textile strips until the bag finds its own star-like geometry — no two pieces resolve into quite the same shape, which is exactly the point.",
    dimensions: "38 × 34 × 14 cm · handle drop 16 cm",
    material: "Hand-woven textile strips, natural fibre core",
    materialKind: "weave",
    handleType: "Hand-braided double handle",
    lining: "Unlined cotton interior with zipped pocket",
    weight: "620 g",
    care: "Brush gently with a dry soft cloth. Keep dry; reshape by hand after rain.",
    rating: 4.9,
    reviews: 82,
    colors: [OAT, CHARCOAL, CLAY, BONE],
    variant: "star",
    model: { kind: "procedural", camera: { position: [2.8, 1.55, 8.2], target: [0, 0.42, 0], fov: 32 }, autoRotate: true },
    featured: true,
    signature: true,
    availability: "made-to-order",
    drop: "Woven to order · ships in 7 days",
    craftNotes: ["Hand-woven star construction", "Braided handle, wrapped core", "Folded, irregular textile points", "Signed interior label"],
  },
  {
    id: "CA-WOV-002",
    slug: "luma-woven-tote",
    name: "Luma Woven Tote",
    subtitle: "Everyday weave, generous volume",
    collection: "Woven",
    category: "Tote bag",
    price: 36500,
    badge: "Bestseller",
    description:
      "A soft, slouching woven tote with cross-strap detailing and braided handles. Carries a laptop, a book and everything in between without losing its shape.",
    story:
      "Luma is woven on a traditional frame loom in the atelier, panel by panel, then joined by hand. The cross-straps are functional, not decorative — they tension the panels so the bag ages gracefully instead of sagging.",
    dimensions: "40 × 32 × 15 cm · handle drop 24 cm",
    material: "Hand-woven cotton-blend textile",
    materialKind: "weave",
    handleType: "Braided double handle",
    lining: "Cotton twill, natural",
    weight: "740 g",
    care: "Spot clean with a damp cloth. Air dry away from direct heat.",
    rating: 4.8,
    reviews: 121,
    colors: [OAT, ESPRESSO, OLIVE],
    variant: "woven",
    featured: true,
    availability: "in-stock",
    craftNotes: ["Frame-loomed panels", "Cross-strap tension construction", "Braided handles", "Interior zip pocket"],
  },
  {
    id: "CA-CRO-003",
    slug: "nube-crochet-shoulder-bag",
    name: "Nube Crochet Shoulder Bag",
    subtitle: "Cloud-soft stitches, sculptural drape",
    collection: "Handcrafted",
    category: "Shoulder bag",
    price: 29800,
    description:
      "Crocheted stitch by stitch in looped rows that give the surface real depth. The shoulder strap is crocheted as one continuous cord, so there is no weak joint.",
    story:
      "Each Nube takes roughly eleven hours to crochet. Our makers work in a single, unbroken spiral from the base, adjusting tension by hand so the bag drapes rather than stands.",
    dimensions: "30 × 24 × 10 cm · strap drop 32 cm",
    material: "Hand-crocheted recycled cotton yarn",
    materialKind: "crochet",
    handleType: "Continuous crocheted shoulder strap",
    lining: "Cotton drawstring pouch insert",
    weight: "480 g",
    care: "Hand wash cold if needed; dry flat. Do not wring.",
    rating: 4.8,
    reviews: 57,
    colors: [SAND, IVORY, CLAY],
    variant: "shoulder",
    featured: true,
    availability: "in-stock",
    craftNotes: ["Single-spiral crochet", "Continuous strap, no join", "Drawstring pouch insert"],
  },
  {
    id: "CA-KNI-004",
    slug: "trama-knitted-tote",
    name: "Trama Knitted Tote",
    subtitle: "A knitted architecture for everyday carry",
    collection: "Handcrafted",
    category: "Tote bag",
    price: 32200,
    description:
      "Knitted in fine V-stitch rows over a structured base. Warm to the touch, surprisingly resilient, and featherlight for a bag this size.",
    story:
      "Trama's makers knit two panels simultaneously and graft them at the base without a seam. The result reads as one continuous textile that behaves like a soft structure.",
    dimensions: "36 × 30 × 13 cm · handle drop 22 cm",
    material: "Fine-gauge knitted cotton-linen yarn",
    materialKind: "knit",
    handleType: "Knitted double handle",
    lining: "Organic cotton twill, oat",
    weight: "520 g",
    care: "Spot clean; store stuffed to hold shape.",
    rating: 4.7,
    reviews: 43,
    colors: [IVORY, OAT, SLATE],
    variant: "tote",
    availability: "in-stock",
    craftNotes: ["Seamless grafted base", "Fine-gauge V-stitch knit", "Structured textile base"],
  },
  {
    id: "CA-GEO-005",
    slug: "facetta-geometric-bag",
    name: "Facetta Geometric Bag",
    subtitle: "Planes and angles, precisely joined",
    collection: "Statement",
    category: "Structured bag",
    price: 44800,
    badge: "New",
    description:
      "A faceted, planar construction cut from firm panels and joined along crisp edges. Architectural from every angle; the geometry is the decoration.",
    story:
      "Facetta is pattern-cut like a piece of joinery: each panel is a flat plane, and the joins are engineered so the silhouette holds without internal framing.",
    dimensions: "32 × 26 × 11 cm · handle drop 12 cm",
    material: "Firm vegetable-tanned leather panels",
    materialKind: "leather",
    handleType: "Rigid top handle",
    lining: "Suede, warm taupe",
    weight: "710 g",
    care: "Wipe with a dry cloth. Condition twice a year.",
    rating: 4.9,
    reviews: 31,
    colors: [ESPRESSO, COGNAC, AZURE],
    variant: "geometric",
    featured: true,
    availability: "in-stock",
    craftNotes: ["Flat-panel engineering", "Crisp mitred joins", "No internal frame"],
  },
  {
    id: "CA-SCU-006",
    slug: "onda-sculptural-shoulder-bag",
    name: "Onda Sculptural Bag",
    subtitle: "A wave held in leather",
    collection: "Sculptural",
    category: "Shoulder bag",
    price: 41800,
    description:
      "Onda leans. A gentle asymmetry in the body is carried through to the handle, so the bag sits at a quiet diagonal against the body — sculptural, never costume.",
    story:
      "The pattern for Onda was draped, not drafted: wet leather pinned over a form until the wave felt inevitable, then translated back into a flat pattern with the lean preserved.",
    dimensions: "34 × 25 × 12 cm · strap drop 34 cm",
    material: "Vegetable-tanned calfskin",
    materialKind: "leather",
    handleType: "Asymmetric shoulder strap",
    lining: "Suede, warm taupe",
    weight: "660 g",
    care: "Keep dry; store stuffed with tissue.",
    rating: 4.8,
    reviews: 48,
    colors: [COGNAC, ESPRESSO, BONE],
    variant: "sculptural",
    featured: true,
    availability: "limited",
    drop: "Limited run of 60",
    craftNotes: ["Draped pattern, preserved lean", "Moulded leather body", "Asymmetric strap anchoring"],
  },
  {
    id: "CA-EVE-007",
    slug: "solen-structured-tote",
    name: "Solen Structured Tote",
    subtitle: "The everyday architectural carry",
    collection: "Everyday",
    category: "Tote bag",
    price: 34000,
    badge: "Bestseller",
    description:
      "A softly structured tote cut from full-grain leather, with a generous interior and hand-rolled handles that settle into the shape of your day.",
    story:
      "Solen began as a study in restraint: one clean silhouette, no exterior logo, and stitching fine enough to disappear. Each bag is saddle-stitched in small batches and finished with a brushed brass clasp.",
    dimensions: "34 × 28 × 13 cm · handle drop 22 cm",
    material: "Full-grain Italian calfskin",
    materialKind: "leather",
    handleType: "Hand-rolled double handle",
    lining: "Organic cotton twill, oat",
    weight: "780 g",
    care: "Wipe with a dry cloth. Condition twice a year with a neutral leather balm.",
    rating: 4.9,
    reviews: 128,
    colors: [AZURE, ESPRESSO, BONE, OLIVE, OXBLOOD],
    variant: "tote",
    featured: true,
    availability: "in-stock",
    related: ["facetta-geometric-bag", "onda-sculptural-shoulder-bag"],
    craftNotes: ["Full-grain calfskin", "Saddle-stitched seams", "Brushed brass clasp"],
  },
  {
    id: "CA-EVE-008",
    slug: "mira-top-handle",
    name: "Mira Top Handle",
    subtitle: "Quiet form, considered volume",
    collection: "Everyday",
    category: "Shoulder bag",
    price: 39500,
    badge: "New",
    description:
      "A sculpted top-handle bag with a curved base, concealed magnetic closure, and a detachable strap for hands-free hours.",
    story:
      "Mira takes its proportions from vintage atelier cases and pares them back to the essentials. The leather is vegetable-tanned so it deepens in tone with every season.",
    dimensions: "29 × 24 × 12 cm · handle drop 11 cm",
    material: "Vegetable-tanned calfskin",
    materialKind: "leather",
    handleType: "Top handle + detachable strap",
    lining: "Suede, warm taupe",
    weight: "690 g",
    care: "Keep away from prolonged moisture. Store in the provided dust bag.",
    rating: 4.8,
    reviews: 64,
    colors: [ESPRESSO, COGNAC, SLATE, BONE],
    variant: "shoulder",
    availability: "in-stock",
    craftNotes: ["Vegetable-tanned calfskin", "Concealed magnetic closure", "Detachable strap"],
  },
  {
    id: "CA-MIN-009",
    slug: "claire-mini-satchel",
    name: "Claire Mini Satchel",
    subtitle: "Small scale, full presence",
    collection: "Everyday",
    category: "Mini bag",
    price: 26500,
    description:
      "A compact companion with a single adjustable strap, brushed hardware, and just enough room for the things you reach for most.",
    story:
      "Claire is the smallest expression of our house language. It is cut from a single hide panel wherever possible, so the grain flows uninterrupted across the front.",
    dimensions: "20 × 16 × 8 cm · strap drop 48–56 cm",
    material: "Full-grain calfskin",
    materialKind: "leather",
    handleType: "Adjustable shoulder strap",
    lining: "Organic cotton twill, oat",
    weight: "410 g",
    care: "Wipe clean with a soft dry cloth.",
    rating: 4.9,
    reviews: 91,
    colors: [BONE, ESPRESSO, AZURE, OXBLOOD],
    variant: "mini",
    availability: "in-stock",
    craftNotes: ["Single-panel cut", "Brushed brass hardware"],
  },
  {
    id: "CA-EVE-010",
    slug: "noa-crossbody",
    name: "Noa Crossbody",
    subtitle: "Made to move lightly",
    collection: "Handcrafted",
    category: "Crossbody bag",
    price: 29500,
    description:
      "A flat, easy crossbody with a folded gusset and an exterior slip pocket. Soft enough to wear all day, tidy enough for evening.",
    story:
      "Noa was designed for long walks and crowded trains. The strap widens where it meets the body to distribute weight, and the interior keeps cards and keys in their own place.",
    dimensions: "25 × 19 × 7 cm · strap drop 52–60 cm",
    material: "Pebbled full-grain leather",
    materialKind: "leather",
    handleType: "Widened crossbody strap",
    lining: "Cotton canvas, natural",
    weight: "520 g",
    care: "Condition lightly after rain, then buff with a dry cloth.",
    rating: 4.7,
    reviews: 53,
    colors: [OLIVE, SLATE, ESPRESSO, COGNAC],
    variant: "crossbody",
    availability: "in-stock",
    craftNotes: ["Folded gusset construction", "Weight-distributing strap"],
  },
  {
    id: "CA-LIM-011",
    slug: "aude-evening-mini",
    name: "Aude Evening Mini",
    subtitle: "For the hours after dusk",
    collection: "Limited Edition",
    category: "Mini bag",
    price: 38900,
    compareAt: 44000,
    badge: "Limited",
    description:
      "A petite leather pouch with a slim top handle and a hidden chain strap, finished with a hand-burnished edge.",
    story:
      "Aude is our smallest piece, made for essentials only. The chain is tucked inside until you need it, keeping the silhouette pure.",
    dimensions: "17 × 12 × 6 cm · handle drop 8 cm",
    material: "Smooth calfskin",
    materialKind: "leather",
    handleType: "Slim top handle + hidden chain",
    lining: "Suede, warm taupe",
    weight: "290 g",
    care: "Keep in its dust bag when not in use.",
    rating: 4.9,
    reviews: 29,
    colors: [AZURE, OXBLOOD, ESPRESSO, BONE],
    variant: "mini",
    availability: "limited",
    drop: "Numbered edition of 40",
    craftNotes: ["Hand-burnished edge", "Hidden chain conversion", "Numbered edition stamp"],
  },
  {
    id: "CA-CAN-012",
    slug: "vela-canvas-tote",
    name: "Vela Canvas Tote",
    subtitle: "Heavy canvas, woven for the week",
    collection: "Woven",
    category: "Tote bag",
    price: 24800,
    description:
      "A hard-wearing canvas tote woven with visible slub texture and reinforced by leather-free textile handles. Beach Saturdays to bookshelf Sundays.",
    story:
      "Vela's cloth is woven slightly irregular on purpose — the slubs catch light and keep the surface from ever looking printed. Handles are woven in the same pass as the body.",
    dimensions: "38 × 30 × 12 cm · handle drop 20 cm",
    material: "Heavy plain-weave cotton canvas",
    materialKind: "canvas",
    handleType: "Woven-in textile handles",
    lining: "Unlined with interior canvas pocket",
    weight: "560 g",
    care: "Machine wash cold, gentle. Air dry.",
    rating: 4.6,
    reviews: 38,
    colors: [IVORY, OAT, OLIVE],
    variant: "tote",
    availability: "made-to-order",
    drop: "Woven to order · ships in 5 days",
    craftNotes: ["Slub-textured plain weave", "Handles woven in one pass"],
  },
];

export const SIGNATURE_PRODUCT = PRODUCTS.find((p) => p.signature) ?? PRODUCTS[0];

export const COLLECTIONS: Array<{ name: ProductCollection; note: string; variant: BagVariant; materialKind: BagMaterialKind; hex: string; slug: string }> = [
  { name: "Sculptural", note: "Form first — bags that hold a pose", variant: "star", materialKind: "weave", hex: "#8a7a63", slug: "etoile-star-woven-bag" },
  { name: "Woven", note: "Loomed and braided textiles", variant: "woven", materialKind: "weave", hex: "#8a7a63", slug: "luma-woven-tote" },
  { name: "Handcrafted", note: "Crocheted, knitted, made stitch by stitch", variant: "shoulder", materialKind: "crochet", hex: "#b39a72", slug: "nube-crochet-shoulder-bag" },
  { name: "Everyday", note: "Leather carry for the rhythm of the week", variant: "tote", materialKind: "leather", hex: "#36628a", slug: "solen-structured-tote" },
  { name: "Statement", note: "Geometric and unapologetic", variant: "geometric", materialKind: "leather", hex: "#2c2622", slug: "facetta-geometric-bag" },
  { name: "Limited Edition", note: "Numbered, small, then gone", variant: "mini", materialKind: "leather", hex: "#602a26", slug: "aude-evening-mini" },
];

export const COLLECTION_NAMES = COLLECTIONS.map((x) => x.name);

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function relatedProducts(product: Product, count = 3): Product[] {
  if (product.related?.length) {
    const found = product.related.map(getProduct).filter((p): p is Product => !!p);
    if (found.length) return found.slice(0, count);
  }
  const sameCollection = PRODUCTS.filter((p) => p.slug !== product.slug && p.collection === product.collection);
  const sameMaterial = PRODUCTS.filter((p) => p.slug !== product.slug && p.materialKind === product.materialKind && p.collection !== product.collection);
  const rest = PRODUCTS.filter((p) => p.slug !== product.slug && p.collection !== product.collection && p.materialKind !== product.materialKind);
  return [...sameCollection, ...sameMaterial, ...rest].slice(0, count);
}

/** 3D presentation for a product — driven entirely by its own data. */
export function presentationFor(product: Product): { variant: BagVariant; materialKind: BagMaterialKind } {
  return { variant: product.variant, materialKind: product.materialKind };
}

export function variantForCategory(category: string): BagVariant {
  void category;
  return "tote";
}

export function resolveColorway(slug: string, colorName: string): Colorway | undefined {
  const product = getProduct(slug);
  return product?.colors.find((cc) => cc.name === colorName) ?? product?.colors[0];
}

export const MAX_PRICE = Math.max(...PRODUCTS.map((p) => p.price));
export const MIN_PRICE = Math.min(...PRODUCTS.map((p) => p.price));

export const FREE_SHIPPING_THRESHOLD = 25000;
export const SHIPPING_OPTIONS = [
  { id: "standard", label: "Standard", detail: "3–5 business days", price: 0, freeAbove: FREE_SHIPPING_THRESHOLD },
  { id: "express", label: "Express", detail: "1–2 business days", price: 1800, freeAbove: Infinity },
  { id: "courier", label: "Insured courier", detail: "Next business day, signature", price: 3200, freeAbove: Infinity },
] as const;
