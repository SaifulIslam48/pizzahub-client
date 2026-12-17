"use client";
import { useEffect, useState } from "react";
import { CATEGORY_COLORS, CATEGORY_IMAGES, fallbackSvg } from "@/lib/constants";

export function ItemImage({ src, category, alt, className }: { src?: string; category?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const url = failed ? fallbackSvg(CATEGORY_COLORS[category || ""]) : src || CATEGORY_IMAGES[category || ""] || fallbackSvg();
  return <img className={className} src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
