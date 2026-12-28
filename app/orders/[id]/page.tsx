import { BagThumb } from "@/components/three/BagThumb";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Truck } from "lucide-react";
import { getOrder } from "@/lib/db";
import { moneyExact } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Order confirmation" };

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const order = await getOrder(id);
  if (!order) notFound();
  return <Confirmation order={order} isNew={isNew === "1"} />;
}

function Confirmation({ order, isNew }: { order: Order; isNew: boolean }) {
  return (
    <div className="mx-auto max-w-[980px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <div className="border border-ink/12 bg-sky-pale/40 px-6 py-10 text-center sm:px-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ink text-ivory">
          <Check size={22} strokeWidth={1.5} />
        </div>
        <p className="eyebrow mt-6 text-sky-deep">{isNew ? "Order confirmed" : "Order details"}</p>
        <h1 className="font-display mt-3 text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.04]">
          {isNew ? "Thank you for your order." : `Order ${order.id}`}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/65">
          {isNew ? (
            <>A confirmation has been prepared for <strong className="font-medium">{order.shipping.email}</strong>. We will dispatch your pieces within one business day.</>
          ) : (
            <>Placed on {new Date(order.createdAt).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" })} · Status: {order.status}</>
          )}
        </p>
        <p className="mt-6 text-[11px] uppercase tracking-[0.16em] text-ink/55">Reference · {order.id}</p>
      </div>

      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <section>
          <h2 className="eyebrow text-ink/60">Shipping to</h2>
          <div className="mt-4 text-sm leading-relaxed text-ink/80">
            <p className="font-medium">{order.shipping.firstName} {order.shipping.lastName}</p>
            <p>{order.shipping.address}{order.shipping.apartment ? `, ${order.shipping.apartment}` : ""}</p>
            <p>{order.shipping.city}, {order.shipping.region} {order.shipping.postal}</p>
            <p>{order.shipping.country}</p>
            <p className="mt-2 text-ink/55">{order.shipping.email}</p>
            {order.shipping.note && <p className="mt-2 italic text-ink/55">“{order.shipping.note}”</p>}
          </div>
        </section>
        <section>
          <h2 className="eyebrow text-ink/60">Delivery</h2>
          <div className="mt-4 flex gap-3 text-sm text-ink/80">
            <Truck size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-sky-deep" />
            <div>
              <p className="capitalize">{order.shipping.shippingMethod} shipping</p>
              <p className="mt-1 text-ink/60">Estimated arrival: {order.estimatedDelivery}</p>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="eyebrow text-ink/60">Pieces</h2>
        <ul className="mt-4 divide-y divide-ink/12 border-y border-ink/12">
          {order.items.map((item, i) => (
            <li key={`${item.slug}-${item.color}-${i}`} className="flex gap-5 py-5">
              <Link href={`/product/${item.slug}`} className="h-28 w-22 shrink-0 overflow-hidden bg-sky-pale">
                <BagThumb slug={item.slug} color={item.color} label={`${item.name} in ${item.color}, three-dimensional view`} />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link href={`/product/${item.slug}`} className="font-display text-xl hover:underline">{item.name}</Link>
                  <p className="mt-0.5 text-xs text-ink/55">{item.color} · Qty {item.qty}</p>
                </div>
                <p className="text-sm tabular-nums">{moneyExact(item.price * item.qty)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="ml-auto mt-6 max-w-sm space-y-2.5 text-sm">
          <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span className="tabular-nums">{moneyExact(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-sky-deep"><span>Promo ({order.promo})</span><span className="tabular-nums">−{moneyExact(order.discount)}</span></div>}
          <div className="flex justify-between"><span className="text-ink/60">Shipping</span><span className="tabular-nums">{order.shippingCost === 0 ? "Complimentary" : moneyExact(order.shippingCost)}</span></div>
          <div className="flex justify-between border-t border-ink/12 pt-3 text-base"><span className="font-medium">Total paid</span><span className="font-display text-2xl tabular-nums">{moneyExact(order.total)}</span></div>
        </div>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-ink/12 pt-8">
        <Link href="/shop" className="inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
          Continue shopping <ArrowRight size={15} />
        </Link>
        <Link href="/orders" className="border-b border-ink pb-1 text-[11px] uppercase tracking-[0.16em] hover:text-sky-deep">All orders</Link>
      </div>
    </div>
  );
}
