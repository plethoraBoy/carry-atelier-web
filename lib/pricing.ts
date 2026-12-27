import { PRODUCTS, SHIPPING_OPTIONS } from "@/lib/products";
import { cartKey } from "@/lib/format";
import type { CartItem, ShippingInfo } from "@/lib/types";

export const PROMOS: Record<string, number> = {
  ATELIER10: 0.1,
  FIRST15: 0.15,
  CARRY20: 0.2,
};

export function resolveCart(items: CartItem[]) {
  const lines = items
    .map((item) => {
      const product = PRODUCTS.find((p) => p.slug === item.slug);
      if (!product) return null;
      const color = product.colors.find((c) => c.name === item.color) ?? product.colors[0];
      return {
        key: cartKey(product.slug, color.name),
        slug: product.slug,
        name: product.name,
        color: color.name,
        price: product.price,
        qty: Math.max(1, Math.min(20, Math.round(item.qty))),
        image: color.card,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  return { lines, subtotal };
}

export function shippingCost(subtotal: number, method: ShippingInfo["shippingMethod"]) {
  const opt = SHIPPING_OPTIONS.find((o) => o.id === method) ?? SHIPPING_OPTIONS[0];
  return subtotal >= opt.freeAbove ? 0 : opt.price;
}

export function totals(items: CartItem[], method: ShippingInfo["shippingMethod"] = "standard", promo?: string) {
  const { lines, subtotal } = resolveCart(items);
  const ship = shippingCost(subtotal, method);
  const rate = promo ? PROMOS[promo.toUpperCase()] ?? 0 : 0;
  const discount = Math.round(subtotal * rate * 100) / 100;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.2 * 100) / 100; // 20% VAT included in EU displayed total
  const total = Math.round((taxable + ship) * 100) / 100;
  return { lines, subtotal, shippingCost: ship, discount, tax, total, rate };
}
