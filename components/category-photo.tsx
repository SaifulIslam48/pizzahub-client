"use client";
import { useState } from "react";
import { CATEGORY_COLORS, CATEGORY_IMAGES, fallbackSvg } from "@/lib/constants";

export function CategoryPhoto({ category }: { category: string }) {
  const [failed, setFailed] = useState(false);
  return <img src={failed ? fallbackSvg(CATEGORY_COLORS[category]) : CATEGORY_IMAGES[category]} alt={category} loading="lazy" onError={() => setFailed(true)} />;
}
