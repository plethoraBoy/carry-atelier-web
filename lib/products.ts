export type Colorway = {
  name: string;
  hex: string;
  image: string;
  card: string;
};

export type Product = {
  slug: string;
  name: string;
  subtitle: string;
  category: "Totes" | "Shoulder" | "Crossbody" | "Mini";
  price: number;
  compareAt?: number;
  badge?: string;
  description: string;
  story: string;
  dimensions: string;
  material: string;
  lining: string;
  weight: string;
  care: string;
  rating: number;
  reviews: number;
  gallery: string[];
  colors: Colorway[];
  featured?: boolean;
};

const color = (name: string, hex: string, key: string): Colorway => ({
  name,
  hex,
  image: `/images/bag-${key}.webp`,
  card: `/images/bag-${key}-card.webp`,
});

const ESPRESSO = color("Espresso", "#2c2622", "espresso");
const AZURE = color("Azure", "#36628a", "azure");
const BONE = color("Bone", "#b09e88", "bone");
const OLIVE = color("Olive", "#484e38", "olive");
const OXBLOOD = color("Oxblood", "#602a26", "oxblood");
const SLATE = color("Slate", "#3a4048", "slate");
const COGNAC = color("Cognac", "#7e4e2e", "cognac");

export const PRODUCTS: Product[] = [
  {
    slug: "solen-structured-tote",
    name: "Solen Structured Tote",
    subtitle: "The everyday architectural carry",
    category: "Totes",
    price: 340,
    badge: "Bestseller",
    description:
      "A softly structured tote cut from full-grain leather, with a generous interior and hand-rolled handles that settle into the shape of your day.",
    story:
      "Solen began as a study in restraint: one clean silhouette, no exterior logo, and stitching fine enough to disappear. Each bag is saddle-stitched in small batches and finished with a brushed brass clasp.",
    dimensions: "34 × 28 × 13 cm · handle drop 22 cm",
    material: "Full-grain Italian calfskin",
    lining: "Organic cotton twill, oat",
    weight: "780 g",
    care: "Wipe with a dry cloth. Condition twice a year with a neutral leather balm.",
    rating: 4.9,
    reviews: 128,
    gallery: [AZURE.image, "/images/bag-detail-handle.webp", "/images/bag-detail-body.webp", AZURE.card],
    colors: [AZURE, ESPRESSO, BONE, OLIVE, OXBLOOD],
    featured: true,
  },
  {
    slug: "mira-top-handle",
    name: "Mira Top Handle",
    subtitle: "Quiet form, considered volume",
    category: "Shoulder",
    price: 395,
    badge: "New",
    description:
      "A sculpted top-handle bag with a curved base, concealed magnetic closure, and a detachable strap for hands-free hours.",
    story:
      "Mira takes its proportions from vintage atelier cases and pares them back to the essentials. The leather is vegetable-tanned so it deepens in tone with every season.",
    dimensions: "29 × 24 × 12 cm · handle drop 11 cm",
    material: "Vegetable-tanned calfskin",
    lining: "Suede, warm taupe",
    weight: "690 g",
    care: "Keep away from prolonged moisture. Store in the provided dust bag.",
    rating: 4.8,
    reviews: 64,
    gallery: [ESPRESSO.image, "/images/bag-detail-body.webp", "/images/bag-detail-handle.webp", ESPRESSO.card],
    colors: [ESPRESSO, COGNAC, SLATE, BONE],
    featured: true,
  },
  {
    slug: "claire-mini-satchel",
    name: "Claire Mini Satchel",
    subtitle: "Small scale, full presence",
    category: "Mini",
    price: 265,
    description:
      "A compact companion with a single adjustable strap, brushed hardware, and just enough room for the things you reach for most.",
    story:
      "Claire is the smallest expression of our house language. It is cut from a single hide panel wherever possible, so the grain flows uninterrupted across the front.",
    dimensions: "20 × 16 × 8 cm · strap drop 48–56 cm",
    material: "Full-grain calfskin",
    lining: "Organic cotton twill, oat",
    weight: "410 g",
    care: "Wipe clean with a soft dry cloth.",
    rating: 4.9,
    reviews: 91,
    gallery: [BONE.image, BONE.card, "/images/bag-detail-handle.webp", "/images/bag-detail-body.webp"],
    colors: [BONE, ESPRESSO, AZURE, OXBLOOD],
    featured: true,
  },
  {
    slug: "noa-crossbody",
    name: "Noa Crossbody",
    subtitle: "Made to move lightly",
    category: "Crossbody",
    price: 295,
    description:
      "A flat, easy crossbody with a folded gusset and an exterior slip pocket. Soft enough to wear all day, tidy enough for evening.",
    story:
      "Noa was designed for long walks and crowded trains. The strap widens where it meets the body to distribute weight, and the interior keeps cards and keys in their own place.",
    dimensions: "25 × 19 × 7 cm · strap drop 52–60 cm",
    material: "Pebbled full-grain leather",
    lining: "Cotton canvas, natural",
    weight: "520 g",
    care: "Condition lightly after rain, then buff with a dry cloth.",
    rating: 4.7,
    reviews: 53,
    gallery: [OLIVE.image, OLIVE.card, "/images/bag-detail-body.webp", "/images/bag-detail-handle.webp"],
    colors: [OLIVE, SLATE, ESPRESSO, COGNAC],
  },
  {
    slug: "isla-day-bag",
    name: "Isla Day Bag",
    subtitle: "Room for the whole day",
    category: "Totes",
    price: 420,
    compareAt: 480,
    badge: "Archive",
    description:
      "Our most generous silhouette, with a reinforced base, interior laptop sleeve, and two deep exterior pockets.",
    story:
      "Isla is built for the days that turn into evenings. A wider gusset gives it presence without bulk, and the reinforced foot studs keep the base pristine.",
    dimensions: "40 × 31 × 15 cm · handle drop 24 cm",
    material: "Full-grain Italian calfskin",
    lining: "Organic cotton twill, oat",
    weight: "960 g",
    care: "Use a soft brush for dust and a neutral balm twice yearly.",
    rating: 4.9,
    reviews: 77,
    gallery: [OXBLOOD.image, OXBLOOD.card, "/images/bag-detail-handle.webp", "/images/bag-detail-body.webp"],
    colors: [OXBLOOD, ESPRESSO, AZURE, SLATE],
  },
  {
    slug: "vesper-shoulder-bag",
    name: "Vesper Shoulder Bag",
    subtitle: "A softer line, a longer strap",
    category: "Shoulder",
    price: 355,
    description:
      "A relaxed shoulder bag with a gentle slouch and an adjustable strap that sits comfortably on the shoulder or across the body.",
    story:
      "Vesper is unlined at the edge so the leather folds naturally. Over time, the corners soften into a shape entirely your own.",
    dimensions: "32 × 22 × 11 cm · strap drop 28–46 cm",
    material: "Supple vegetable-tanned leather",
    lining: "Suede, warm taupe",
    weight: "640 g",
    care: "Store stuffed with tissue to preserve the soft silhouette.",
    rating: 4.8,
    reviews: 42,
    gallery: [COGNAC.image, COGNAC.card, "/images/bag-detail-body.webp", "/images/bag-detail-handle.webp"],
    colors: [COGNAC, BONE, OLIVE, ESPRESSO],
  },
  {
    slug: "lin-small-tote",
    name: "Lin Small Tote",
    subtitle: "Light, quiet, everyday",
    category: "Totes",
    price: 285,
    description:
      "A pared-back small tote with open top, interior key leash, and hand-painted edge finish.",
    story:
      "Lin is the bag you reach for when you want your hands free and your mind uncluttered. Nothing extra, nothing missing.",
    dimensions: "28 × 24 × 11 cm · handle drop 21 cm",
    material: "Pebbled full-grain leather",
    lining: "Organic cotton twill, oat",
    weight: "560 g",
    care: "Wipe with a dry cloth; avoid direct heat.",
    rating: 4.7,
    reviews: 36,
    gallery: [SLATE.image, SLATE.card, "/images/bag-detail-handle.webp", "/images/bag-detail-body.webp"],
    colors: [SLATE, AZURE, BONE, ESPRESSO],
  },
  {
    slug: "aude-evening-mini",
    name: "Aude Evening Mini",
    subtitle: "For the hours after dusk",
    category: "Mini",
    price: 230,
    description:
      "A petite leather pouch with a slim top handle and a hidden chain strap, finished with a hand-burnished edge.",
    story:
      "Aude is our smallest piece, made for essentials only. The chain is tucked inside until you need it, keeping the silhouette pure.",
    dimensions: "17 × 12 × 6 cm · handle drop 8 cm",
    material: "Smooth calfskin",
    lining: "Suede, warm taupe",
    weight: "290 g",
    care: "Keep in its dust bag when not in use.",
    rating: 4.9,
    reviews: 29,
    gallery: [AZURE.card, AZURE.image, "/images/bag-detail-handle.webp", "/images/bag-detail-body.webp"],
    colors: [AZURE, OXBLOOD, ESPRESSO, BONE],
  },
];

export const HERO_SWATCHES = [ESPRESSO, AZURE, BONE];

export const CATEGORIES = ["All", "Totes", "Shoulder", "Crossbody", "Mini"] as const;

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const FREE_SHIPPING_THRESHOLD = 250;
export const SHIPPING_OPTIONS = [
  { id: "standard", label: "Standard", detail: "3–5 business days", price: 0, freeAbove: FREE_SHIPPING_THRESHOLD },
  { id: "express", label: "Express", detail: "1–2 business days", price: 18, freeAbove: Infinity },
  { id: "courier", label: "Insured courier", detail: "Next business day, signature", price: 32, freeAbove: Infinity },
] as const;
