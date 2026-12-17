"use client";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { fmtDate } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { StatCard } from "@/components/stat-card";
import { ErrorState, Loader } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/confirm-provider";
type Sub = { plan: string; expiresAt: string | null; activeLimit: number | null; activeCount: number; cancelAtPeriodEnd: boolean };

export default function SubscriptionPage() {
  const { data: me, loading, error, reload } = useApi<Sub>("/api/vendor/subscription");
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);

  if (loading) return <Loader />;
  if (error || !me) return <ErrorState message={error?.message || "Could not load subscription"} onRetry={reload} />;
  const premium = me.plan === "premium";

  const upgrade = async () => {
    setBusy(true);
    const r = await act(() => api<{ url: string }>("/api/payments/checkout", { method: "POST" }));
    if (r?.url) window.location.href = r.url; // Stripe Checkout
    else setBusy(false);
  };

  const cancel = async () => {
    if (!(await confirm({ title: "Cancel subscription?", text: "Premium stays active until the end of the paid period, then your account returns to the Free plan.", confirmText: "Cancel subscription", danger: true }))) return;
    if (await act(() => api("/api/payments/cancel", { method: "POST" }), "Auto-renewal cancelled.")) reload();
  };

  return (
    <>
      <PageHeader title="Subscription" subtitle="Upgrades are activated only after a verified Stripe webhook." />
      <div className="stats three">
        <StatCard label="Current plan" value={<span style={{ textTransform: "capitalize" }}>{me.plan}</span>} />
        <StatCard label="Active items" value={me.activeLimit === null ? `${me.activeCount} (unlimited)` : `${me.activeCount} / ${me.activeLimit}`} />
        <StatCard label={me.cancelAtPeriodEnd ? "Premium ends" : "Renews / expires"} value={premium ? fmtDate(me.expiresAt) : "—"} />
      </div>
      <div className="panel" style={{ maxWidth: 640 }}>
        <h3>Free vs Premium</h3>
        <table>
          <thead><tr><th>Feature</th><th>Free</th><th>Premium</th></tr></thead>
          <tbody>
            <tr><td>Active menu items</td><td>Max 3</td><td>Unlimited</td></tr>
            <tr><td>Vendor dashboard</td><td>Basic</td><td>Basic</td></tr>
            <tr><td>Premium badge</td><td>—</td><td>Yes</td></tr>
            <tr><td>Featured homepage placement</td><td>—</td><td>Yes</td></tr>
          </tbody>
        </table>
        <br />
        {premium ? (
          <>
            <div className="notice ok">{me.cancelAtPeriodEnd ? `Auto-renewal is off. Premium ends on ${fmtDate(me.expiresAt)}.` : "You are on Premium."}</div>
            {!me.cancelAtPeriodEnd ? <Button variant="destructive" size="sm" onClick={cancel}>Cancel subscription</Button> : null}
          </>
        ) : (
          <Button onClick={upgrade} disabled={busy}>{busy ? "Redirecting to Stripe..." : "Upgrade to Premium — $20/month"}</Button>
        )}
      </div>
    </>
  );
}
