"use client";
import { useState } from "react";
import { useApi, useDebounced } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { CATEGORIES } from "@/lib/constants";
import { money } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { useConfirm } from "@/components/confirm-provider";
import { ItemImage } from "@/components/item-image";
import type { MenuItem } from "@/types";

export default function ManageItems() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const q = useDebounced(search);
  const params = new URLSearchParams();
  if (q.trim()) params.set("search", q.trim());
  if (status) params.set("status", status);
  if (category) params.set("category", category);
  const { data, loading, error, reload } = useApi<{ items: MenuItem[] }>(`/api/admin/items?${params}`);
  const items = data?.items ?? [];
  const confirm = useConfirm();
  const [view, setView] = useState<MenuItem | null>(null);

  const setItemStatus = async (i: MenuItem, s: string) => {
    await act(() => api(`/api/admin/items/${i.id}/status`, { method: "PATCH", body: { status: s } }), "Item updated.");
    reload();
  };
  const del = async (i: MenuItem) => {
    if (!(await confirm({ title: "Delete item?", text: "This removes the item from the platform.", confirmText: "Delete", danger: true }))) return;
    if (await act(() => api(`/api/admin/items/${i.id}`, { method: "DELETE" }), "Item deleted.")) reload();
  };

  return (
    <>
      <PageHeader title="Manage Menu Items" subtitle="Approve or reject pending items. Only approved and active items appear publicly." />
      <div className="toolbar" style={{ gridTemplateColumns: "2fr 1fr 1fr" }}>
        <Input placeholder="Search by item name" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search items" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="inactive">Inactive</option>
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !items.length ? <EmptyState title="No items found" /> : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Item</th><th>Vendor</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td><div className="cell-item"><ItemImage className="tbl-img" src={i.images[0]} category={i.category} alt={i.itemName} /><b>{i.itemName}</b></div></td>
                  <td>{i.vendor?.businessName}</td><td>{i.category}</td><td>{money(i.price)}</td><td><StatusBadge status={i.status} /></td>
                  <td className="acts">
                    <Button size="sm" variant="outline" onClick={() => setView(i)}>View</Button>
                    {i.status === "pending" ? (
                      <><Button size="sm" onClick={() => setItemStatus(i, "approved")}>Approve</Button><Button size="sm" variant="destructive" onClick={() => setItemStatus(i, "rejected")}>Reject</Button></>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setItemStatus(i, i.status === "approved" ? "inactive" : "approved")}>{i.status === "approved" ? "Deactivate" : "Re-approve"}</Button>
                    )}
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
                <dt>Vendor</dt><dd>{view.vendor?.businessName}</dd><dt>Category</dt><dd>{view.category}</dd><dt>Location</dt><dd>{view.location}</dd>
                <dt>Price</dt><dd>{money(view.price)}</dd><dt>Status</dt><dd><StatusBadge status={view.status} /></dd><dt>Description</dt><dd>{view.description}</dd>
              </dl>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
