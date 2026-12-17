import Link from "next/link";
import { ItemImage } from "./item-image";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/utils";
import type { MenuItem } from "@/types";

export function ItemCard({ item }: { item: MenuItem }) {
  const premium = item.vendor?.isPremium;
  return (
    <article className="card">
      <div className="thumb">
        <ItemImage src={item.images?.[0]} category={item.category} alt={item.itemName} />
        <span className={`tag ${premium ? "gold" : ""}`}>{premium ? "PREMIUM" : item.category.split(" ")[0].toUpperCase()}</span>
      </div>
      <div className="body">
        <span className="cat">{item.category}</span>
        <h3>{item.itemName}</h3>
        <span className="loc">📍 {item.location}</span>
        <div className="foot">
          <div>
            <div className="price">{money(item.price)}</div>
            <div className="vend">{item.vendor?.businessName}</div>
          </div>
          <Button asChild size="sm"><Link href={`/menu/${item.id}`}>View Details</Link></Button>
        </div>
      </div>
    </article>
  );
}
