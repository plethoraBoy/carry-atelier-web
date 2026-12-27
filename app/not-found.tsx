import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65svh] max-w-[900px] flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow text-sky-deep">404</p>
      <h1 className="font-display mt-4 text-[clamp(3rem,7vw,6rem)] leading-none">Nothing here.</h1>
      <p className="mt-5 max-w-md text-sm text-ink/60">The piece or page you are looking for may have moved on. The collection is still here.</p>
      <Link href="/shop" className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
        View the collection <ArrowRight size={15} />
      </Link>
    </div>
  );
}
