"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";

const NAV = [
  { href: "/shop", label: "Collection" },
  { href: "/about", label: "Atelier" },
  { href: "/orders", label: "Orders" },
];

export function Header() {
  const pathname = usePathname();
  const { count, wishlist, setDrawer } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-300 ${scrolled ? "bg-ivory/92 backdrop-blur-md border-b border-ink/10" : "bg-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:h-20 sm:px-8 lg:px-12">
        <button type="button" className="lg:hidden -ml-2 p-2" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((v) => !v)}>
          {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>

        <Link href="/" className="group flex items-center gap-2.5" aria-label="MARE home">
          <span className="font-display text-[26px] leading-none tracking-[0.16em] sm:text-[30px]">MARE</span>
          <span className="mt-1 hidden text-[9px] uppercase tracking-[0.24em] text-ink/55 sm:inline">Carry Atelier</span>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative py-1 text-[12px] uppercase tracking-[0.16em] transition-colors hover:text-sky-deep ${pathname.startsWith(item.href) ? "text-sky-deep" : "text-ink/80"}`}
            >
              {item.label}
              {pathname.startsWith(item.href) && (
                <motion.span layoutId="nav-underline" className="absolute -bottom-1 left-0 right-0 h-px bg-sky-deep" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/wishlist" aria-label={`Saved items, ${wishlist.length}`} className="relative p-2.5 transition-opacity hover:opacity-60">
            <Heart size={19} strokeWidth={1.5} />
            {wishlist.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-deep px-1 text-[9px] font-medium text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <button type="button" onClick={() => setDrawer(true)} aria-label={`Open shopping bag, ${count} items`} className="relative flex items-center gap-2 p-2.5 transition-opacity hover:opacity-60">
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="text-[11px] uppercase tracking-[0.14em]">Bag</span>
            <AnimatePresence mode="popLayout">
              <motion.span
                key={count}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] text-ivory"
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink/10 bg-ivory lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col px-6 py-5">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="border-b border-ink/10 py-4 font-display text-2xl">
                  {item.label}
                </Link>
              ))}
              <Link href="/wishlist" className="py-4 font-display text-2xl">Saved pieces</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
