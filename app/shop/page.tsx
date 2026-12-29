import type { Metadata } from "next";
import { Collection } from "@/components/Collection";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "The Collection",
  description: "Twelve handcrafted bags across six collections — woven textile, crochet, knit, canvas and full-grain leather.",
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <Reveal className="mb-12 flex flex-col justify-between gap-6 border-b border-ink/12 pb-10 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-sky-deep">All pieces · Autumn / Winter</p>
          <h1 className="font-display mt-4 text-[clamp(3rem,6.4vw,6rem)] leading-[0.96]">
            The <em className="italic text-sky-deep">collection</em>
          </h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink/65">
          Twelve pieces, six collections, one house language. Filter by collection, material, colourway or price — woven, crocheted, knitted and cut in leather, each made in small batches.
        </p>
      </Reveal>
      <Collection initialCategory={category} />
    </div>
  );
}
