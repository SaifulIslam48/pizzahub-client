"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { money } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useConfirm } from "@/components/confirm-provider";
import { ItemImage } from "@/components/item-image";
import type { MenuItem } from "@/types";

export default function MyItems() {
  const { data, loading, error, reload } = useApi<{ items: MenuItem[] }>("/api/vendor/items");
  const items = data?.items ?? [];
  const confirm = useConfirm();
  const [view, setView] = useState<MenuItem | null>(null);

  const toggle = async (i: MenuItem) => {
    if (await act(() => api(`/api/vendor/items/${i.id}/availability`, { method: "PATCH", body: { isAvailable: !i.isAvailable } }), i.isAvailable ? "Item set to inactive." : "Item is now active.")) reload();
  };
  const del = async (i: MenuItem) => {
    if (!(await confirm({ title: "Delete item?", text: "This removes the item from your menu permanently.", confirmText: "Delete", danger: true }))) return;
    if (await act(() => api(`/api/vendor/items/${i.id}`, { method: "DELETE" }), "Item deleted.")) reload();
  };

  return (
    <>
      <PageHeader title="My Menu Items" subtitle="Rejected items are hidden from customers." action={<Button asChild size="sm"><Link href="/vendor/add">+ Add Menu Item</Link></Button>} />
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !items.length ? (
        <EmptyState title="No menu items yet" text="Add your first pizza to start receiving orders." href="/vendor/add" cta="Add Menu Item" />
      ) : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Item</th><th>Category</th><th>Location</th><th>Price</th><th>Status</th><th>Availability</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td><div className="cell-item"><ItemImage className="tbl-img" src={i.images[0]} category={i.category} alt={i.itemName} /><b>{i.itemName}</b></div></td>
                  <td>{i.category}</td><td>{i.location}</td><td>{money(i.price)}</td><td><StatusBadge status={i.status} /></td>
                  <td><Button size="sm" variant={i.isAvailable ? "default" : "outline"} onClick={() => toggle(i)}>{i.isAvailable ? "Active" : "Inactive"}</Button></td>
                  <td className="acts">
                    <Button size="sm" variant="outline" onClick={() => setView(i)}>View</Button>
                    <Button size="sm" variant="outline" asChild><Link href={`/vendor/items/${i.id}/edit`}>Edit</Link></Button>
                    <Button size="sm" variant="destructive" onClick={() => del(i)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent wide>
          {view ? (
            <>
              <DialogTitle>{view.itemName}</DialogTitle>
              <div className="gallery" style={{ marginTop: "1rem" }}>
                <div className="thumbs" style={{ marginTop: 0 }}>
                  {(view.images.length ? view.images : [""]).map((src, i) => <div key={i}><ItemImage src={src || undefined} category={view.category} alt={view.itemName} /></div>)}
                </div>
              </div>
              <dl className="kv">
                <dt>Category</dt><dd>{view.category}</dd>
                <dt>Location</dt><dd>{view.location}</dd>
                <dt>Price</dt><dd>{money(view.price)}</dd>
                <dt>Status</dt><dd><StatusBadge status={view.status} /></dd>
                <dt>Availability</dt><dd>{view.isAvailable ? "Active" : "Inactive"}</dd>
                <dt>Description</dt><dd>{view.description}</dd>
              </dl>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
