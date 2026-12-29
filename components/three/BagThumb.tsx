"use client";

import { BagViewer } from "@/components/three/BagViewer";
import { getProduct, resolveColorway } from "@/lib/products";

/** Live 3D thumbnail for cart / checkout / order line items (no flat photo). */
export function BagThumb({
  slug,
  color,
  label,
}: {
  slug: string;
  color: string;
  label: string;
}) {
  const product = getProduct(slug);
  const hex = resolveColorway(slug, color)?.hex ?? "#6a5443";
  const variant = product?.variant ?? "tote";
  const materialKind = product?.materialKind ?? "leather";
  return (
    <BagViewer
      color={hex}
      mode="card"
      variant={variant}
      materialKind={materialKind}
      modelUrl={product?.model?.modelUrl}
      ariaLabel={label}
      className="h-full w-full"
    />
  );
}
