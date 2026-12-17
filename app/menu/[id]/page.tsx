import type { Metadata } from "next";
import { ItemDetails } from "@/components/item-details";

export const metadata: Metadata = { title: "Menu Item" };

export default async function MenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="page">
      <ItemDetails id={id} />
    </div>
  );
}
