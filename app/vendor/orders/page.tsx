"use client";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { fmtDate } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/confirm-provider";
import type { Order } from "@/types";

export default function VendorOrders() {
  const { data, loading, error, reload } = useApi<{ orders: Order[] }>("/api/vendor/orders");
  const orders = data?.orders ?? [];
  const confirm = useConfirm();

  const decide = async (o: Order, status: "accepted" | "rejected") => {
    const ok = await confirm({
      title: status === "accepted" ? "Accept order?" : "Reject order?",
      text: "The customer will see the updated status. This can only be done once.",
      confirmText: status === "accepted" ? "Accept" : "Reject",
      danger: status === "rejected",
    });
    if (ok && (await act(() => api(`/api/vendor/orders/${o.id}`, { method: "PATCH", body: { status } }), `Order ${status}.`))) reload();
    else if (ok) reload();
  };

  return (
    <>
      <PageHeader title="Customer Orders" subtitle="Only pending orders can be accepted or rejected, and only once." />
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !orders.length ? (
        <EmptyState title="No orders yet" text="Customer orders will appear here." />
      ) : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Customer</th><th>Item</th><th>Qty</th><th>Delivery date</th><th>Address</th><th>Message</th><th>Requested</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.customer?.name}<div className="muted" style={{ fontSize: ".78rem" }}>{o.customer?.email}</div></td>
                  <td>{o.item?.itemName ?? "Deleted item"}</td><td>{o.quantity}</td><td>{o.deliveryDate}</td>
                  <td>{o.deliveryAddress}</td><td>{o.message || "—"}</td><td>{fmtDate(o.createdAt)}</td><td><StatusBadge status={o.status} /></td>
                  <td className="acts">
                    {o.status === "pending" ? (
                      <>
                        <Button size="sm" onClick={() => decide(o, "accepted")}>Accept</Button>
                        <Button size="sm" variant="destructive" onClick={() => decide(o, "rejected")}>Reject</Button>
                      </>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
