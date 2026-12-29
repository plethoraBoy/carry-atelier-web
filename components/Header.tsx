"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";

const NAV = [
  { href: "/shop", label: "Collection" },
  { href: "/about", label: "The atelier" },
  { href: "/orders", label: "Orders & care" },
];

export function Header() {
  const pathname = usePathname();
  const { count, wishlist, setDrawer } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="site-announcement">
        Considered objects · Complimentary shipping over ₹25,000 · Made to be kept
      </div>
      <header className={"site-header sticky top-0 z-40 transition-shadow duration-300 " + (scrolled ? "shadow-[0_8px_28px_rgba(33,25,20,0.06)]" : "")}>
        <div className="site-header__inner mx-auto flex max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-14">
          <button
            type="button"
            className=" -ml-2 p-2 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={19} strokeWidth={1.5} /> : <Menu size={19} strokeWidth={1.5} />}
          </button>

          <Link href="/" className="group flex items-center gap-3" aria-label="Carry Atelier home">
            <span className="site-header__logo font-display text-[28px] leading-none sm:text-[31px]">Carry Atelier</span>
            <span className="hidden h-7 w-px bg-ink/20 sm:block" />
            <span className="hidden pt-0.5 text-[8px] uppercase leading-[1.5] tracking-[0.2em] text-ink/55 sm:block">Carry<br />atelier</span>
          </Link>

          <nav className="hidden items-center gap-10 lg:flex" aria-label="Main navigation">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={"site-header__link py-2 text-[9px] uppercase tracking-[0.2em] transition-colors hover:text-sky-deep " + (active ? "text-sky-deep" : "text-ink/75")}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/wishlist"
              aria-label={"Saved pieces, " + wishlist.length}
              className="relative flex h-10 w-10 items-center justify-center transition-colors hover:text-sky-deep"
            >
              <Heart size={18} strokeWidth={1.4} />
              {wishlist.length > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-deep px-1 text-[9px] text-ivory">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label={"Open shopping bag, " + count + " items"}
              className="flex h-10 items-center gap-2 border-l border-ink/15 pl-3 transition-colors hover:text-sky-deep"
            >
              <ShoppingBag size={18} strokeWidth={1.4} />
              <span className="hidden text-[9px] uppercase tracking-[0.17em] sm:inline">Bag</span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={count}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[9px] text-ivory"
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
              <div className="flex flex-col px-6 py-4">
                {NAV.map((item, index) => (
                  <Link key={item.href} href={item.href} className="flex items-center justify-between border-b border-ink/10 py-4">
                    <span className="font-display text-2xl">{item.label}</span>
                    <span className="eyebrow text-ink/35">0{index + 1}</span>
                  </Link>
                ))}
                <Link href="/wishlist" className="py-4 font-display text-2xl">Saved pieces</Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}