"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useApi } from "@/hooks/use-api";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ItemImage } from "./item-image";
import { Loader } from "./states";
import { OrderForm } from "./order-form";
import type { MenuItem } from "@/types";

export function ItemDetails({ id }: { id: string }) {
  const { data, loading, error } = useApi<{ item: MenuItem }>(`/api/menu/${id}`, { auth: false });
  const item = data?.item;
  const { data: session } = authClient.useSession();
  const [active, setActive] = useState(0);

  if (loading) return <div className="container"><Loader text="Loading item..." /></div>;
  if (error || !item) {
    return (
      <div className="center-page">
        <div>
          <div className="big">?</div>
          <h2>Item not found</h2>
          <p className="muted" style={{ margin: ".6rem 0 1.5rem" }}>{error?.message || "This menu item ID is invalid or was removed."}</p>
          <Button asChild><Link href="/menu">Back to Menu</Link></Button>
        </div>
      </div>
    );
  }

  const role = session?.user?.role as string | undefined;
  const own = !!session && session.user.id === item.vendor?.id;
  const imgs = item.images?.length ? item.images : [""];

  let orderBlock: React.ReactNode;
  if (!session) {
    orderBlock = (
      <>
        <div className="notice info">Please sign in as a customer to order.</div>
        <Button asChild size="block"><Link href={`/signin?callbackUrl=/menu/${item.id}`}>Sign in to Order</Link></Button>
      </>
    );
  } else if (own) {
    orderBlock = <div className="notice info">This is your own item. Vendors cannot order it.</div>;
  } else if (role !== "customer") {
    orderBlock = <div className="notice info">{role === "vendor" ? "Vendors cannot place customer orders." : "Admins cannot place customer orders."}</div>;
  } else {
    orderBlock = <OrderForm itemId={item.id} price={item.price} />;
  }

  return (
    <div className="container">
      <Link href="/menu" className="muted" style={{ fontSize: ".9rem" }}>&larr; Back to menu</Link>
      <div className="detail" style={{ marginTop: "1rem" }}>
        <div className="gallery">
          <div className="main"><ItemImage src={imgs[active] || undefined} category={item.category} alt={item.itemName} /></div>
          {imgs.length > 1 ? (
            <div className="thumbs">
              {imgs.map((src, i) => (
                <div key={i} className={i === active ? "on" : ""} onClick={() => setActive(i)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setActive(i)}>
                  <ItemImage src={src || undefined} category={item.category} alt={`${item.itemName} ${i + 1}`} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div>
          {item.vendor?.isPremium ? <span className="tag gold static">PREMIUM VENDOR</span> : null}
          <h1>{item.itemName}</h1>
          <p className="muted">{item.category} &bull; 📍 {item.location}</p>
          <p style={{ margin: "1rem 0" }}>{item.description}</p>
          <div className="price price-lg">{money(item.price)}</div>
          <p className="vend" style={{ marginTop: ".6rem" }}>Vendor: <b style={{ color: "var(--ink)" }}>{item.vendor?.businessName}</b></p>
          <div className="detail-box">
            <h3>Place your order</h3>
            {orderBlock}
          </div>
        </div>
      </div>
    </div>
  );
}
