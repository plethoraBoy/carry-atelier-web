import { NextResponse } from "next/server";
import { getOrders, saveOrder } from "@/lib/db";
import { totals } from "@/lib/pricing";
import type { CartItem, Order, ShippingInfo } from "@/lib/types";

const COUNTRIES = ["Ireland", "United Kingdom", "France", "Germany", "Netherlands", "Belgium", "Italy", "Spain", "United States", "Canada", "Australia"];
const METHODS = ["standard", "express", "courier"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      items?: CartItem[];
      shipping?: Partial<ShippingInfo>;
      promo?: string;
    };
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
    }
    const calc = totals(items, "standard");
    if (calc.lines.length === 0) {
      return NextResponse.json({ error: "No valid items in your bag." }, { status: 400 });
    }

    const s = body.shipping ?? {};
    const required: Array<keyof ShippingInfo> = ["email", "firstName", "lastName", "address", "city", "region", "postal", "country"];
    for (const field of required) {
      if (typeof s[field] !== "string" || !s[field]?.trim()) {
        return NextResponse.json({ error: `Please enter your ${field.replace(/([A-Z])/g, " $1").toLowerCase()}.` }, { status: 400 });
      }
    }
    if (!EMAIL.test(String(s.email).trim())) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!COUNTRIES.includes(String(s.country))) {
      return NextResponse.json({ error: "Please choose a supported shipping country." }, { status: 400 });
    }
    const method = METHODS.includes(String(s.shippingMethod)) ? (s.shippingMethod as ShippingInfo["shippingMethod"]) : "standard";
    const finalTotals = totals(items, method, body.promo);

    const shipping: ShippingInfo = {
      email: String(s.email).trim().toLowerCase(),
      firstName: String(s.firstName).trim(),
      lastName: String(s.lastName).trim(),
      address: String(s.address).trim(),
      apartment: s.apartment ? String(s.apartment).trim() : undefined,
      city: String(s.city).trim(),
      region: String(s.region).trim(),
      postal: String(s.postal).trim(),
      country: String(s.country),
      phone: s.phone ? String(s.phone).trim() : undefined,
      shippingMethod: method,
      note: s.note ? String(s.note).trim() : undefined,
    };

    const days = method === "courier" ? 1 : method === "express" ? 2 : 5;
    const est = new Date(Date.now() + days * 86400000);
    const order: Order = {
      id: `MR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: finalTotals.lines.map(({ slug, name, color, price, qty, image }) => ({ slug, name, color, price, qty, image })),
      shipping,
      subtotal: finalTotals.subtotal,
      shippingCost: finalTotals.shippingCost,
      discount: finalTotals.discount,
      tax: finalTotals.tax,
      total: finalTotals.total,
      promo: finalTotals.rate ? body.promo?.toUpperCase() : undefined,
      status: "confirmed",
      estimatedDelivery: est.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    };

    await saveOrder(order);
    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We could not place your order. Please try again." }, { status: 500 });
  }
}
