"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { fmtDate, money } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useConfirm } from "@/components/confirm-provider";
import { ItemImage } from "@/components/item-image";
import type { Order } from "@/types";

export default function MyOrders() {
  const { data, loading, error, reload } = useApi<{ orders: Order[] }>("/api/orders");
  const orders = data?.orders ?? [];
  const confirm = useConfirm();
  const [view, setView] = useState<Order | null>(null);

  const cancel = async (o: Order) => {
    if (!(await confirm({ title: "Cancel order?", text: "This cannot be undone.", confirmText: "Cancel order", danger: true }))) return;
    await act(() => api(`/api/orders/${o.id}/cancel`, { method: "PATCH" }), "Order cancelled.");
    reload();
  };

  return (
    <>
      <PageHeader title="My Orders" subtitle="Pending orders can be cancelled. Accepted or rejected orders cannot." />
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !orders.length ? (
        <EmptyState title="No orders yet" text="Browse the menu to place your first order." href="/menu" cta="Browse Menu" />
      ) : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Item</th><th>Vendor</th><th>Delivery date</th><th>Address</th><th>Requested</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><div className="cell-item"><ItemImage className="tbl-img" src={o.item?.images[0]} category={o.item?.category} alt={o.item?.itemName ?? "Item"} /><b>{o.item?.itemName ?? "Deleted item"}</b></div></td>
                  <td>{o.vendor?.businessName}</td><td>{o.deliveryDate}</td><td>{o.deliveryAddress}</td><td>{fmtDate(o.createdAt)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="acts">
                    <Button size="sm" variant="outline" onClick={() => setView(o)}>Details</Button>
                    {o.status === "pending" ? <Button size="sm" variant="destructive" onClick={() => cancel(o)}>Cancel</Button> : null}
                    {o.status === "accepted" ? <Button size="sm" onClick={() => toast.info("Payment for food orders is not part of this platform yet.")}>Pay Now</Button> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          {view ? (
            <>
              <DialogTitle>Order details</DialogTitle>
              <dl className="kv">
                <dt>Item</dt><dd>{view.item?.itemName ?? "Deleted item"} × {view.quantity}</dd>
                <dt>Total</dt><dd>{view.item ? money(view.item.price * view.quantity) : "—"}</dd>
                <dt>Vendor</dt><dd>{view.vendor?.businessName}</dd>
                <dt>Delivery date</dt><dd>{view.deliveryDate}</dd>
                <dt>Address</dt><dd>{view.deliveryAddress}</dd>
                <dt>Message</dt><dd>{view.message || "—"}</dd>
                <dt>Requested</dt><dd>{fmtDate(view.createdAt)}</dd>
                <dt>Status</dt><dd><StatusBadge status={view.status} /></dd>
              </dl>
              <h3 style={{ fontSize: "1rem" }}>Order timeline</h3>
              <ol className="timeline">
                <li className="done">Order requested <small>{fmtDate(view.createdAt)}</small></li>
                <li className={view.status === "pending" ? "now" : "done"}>Vendor review</li>
                <li className={view.status === "pending" ? "" : view.status === "accepted" ? "done" : "bad"}>
                  {view.status === "pending" ? "Awaiting decision" : view.status === "accepted" ? "Accepted by vendor" : view.status === "rejected" ? "Rejected by vendor" : "Cancelled by you"}
                </li>
              </ol>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
