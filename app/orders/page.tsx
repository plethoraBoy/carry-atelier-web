"use client";

import { BagThumb } from "@/components/three/BagThumb";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { moneyExact } from "@/lib/format";

export default function OrdersPage() {
  const { orders, hydrated } = useStore();

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <div className="border-b border-ink/12 pb-8">
        <p className="eyebrow text-sky-deep">Your archive</p>
        <h1 className="font-display mt-3 text-[clamp(2.8rem,5.6vw,5.2rem)] leading-none">Orders</h1>
        <p className="mt-4 max-w-lg text-sm text-ink/60">Orders placed in this browser are kept here and in the studio archive, so you can revisit confirmation details any time.</p>
      </div>

      {!hydrated ? (
        <div className="py-24 text-center text-sm text-ink/50">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center py-28 text-center">
          <Package size={44} strokeWidth={1} className="text-ink/25" />
          <h2 className="font-display mt-6 text-4xl">No orders yet</h2>
          <p className="mt-3 max-w-sm text-sm text-ink/60">When you place an order, its confirmation and delivery estimate will appear here.</p>
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
            Explore the collection <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-ink/12 border-y border-ink/12">
          {orders.map((order) => (
            <li key={order.id} className="py-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="eyebrow text-ink/80">{order.id}</span>
                    <span className="bg-sky-pale px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-sky-deep">{order.status}</span>
                  </div>
                  <p className="mt-2 text-xs text-ink/55">
                    Placed {new Date(order.createdAt).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" })} · {order.items.reduce((n, i) => n + i.qty, 0)} items
                  </p>
                  <div className="mt-4 flex gap-3">
                    {order.items.slice(0, 4).map((item, i) => (
                      <div key={`${item.slug}-${item.color}-${i}`} className="h-20 w-16 overflow-hidden bg-sky-pale">
                        <BagThumb slug={item.slug} color={item.color} label={`${item.name} in ${item.color}, three-dimensional view`} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <span className="font-display text-2xl tabular-nums">{moneyExact(order.total)}</span>
                  <Link href={`/orders/${order.id}`} className="inline-flex items-center gap-2 border-b border-ink pb-1 text-[11px] uppercase tracking-[0.16em] hover:text-sky-deep">
                    View confirmation <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
