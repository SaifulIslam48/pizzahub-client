import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuBrowser } from "@/components/menu-browser";
import { Loader } from "@/components/states";

export const metadata: Metadata = { title: "Browse Menu" };

export default function MenuPage() {
  return (
    <div className="page">
      <Suspense fallback={<div className="container"><Loader /></div>}>
        <MenuBrowser />
      </Suspense>
    </div>
  );
}
