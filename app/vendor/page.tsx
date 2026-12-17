"use client";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import { PageHeader } from "@/components/dashboard/shell";
import { SimpleBarChart } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { ErrorState, Loader } from "@/components/states";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/utils";

type Stats = {
  stats: {
    totalItems: number; activeItems: number; pendingItems: number; pendingOrders: number; acceptedOrders: number;
    plan: "free" | "premium"; expiresAt: string | null; itemLimit: number | null; activeCount: number;
  };
  last7Days: { day: string; orders: number }[];
};

export default function VendorOverview() {
  const { data, loading, error, reload } = useApi<Stats>("/api/vendor/stats");
  const s = data?.stats;
  if (loading) return <Loader text="Loading dashboard..." />;
  if (error || !s) return <ErrorState message={error?.message || "Could not load dashboard"} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Vendor Overview" subtitle="Your restaurant at a glance." action={<Button asChild size="sm"><Link href="/vendor/add">+ Add Menu Item</Link></Button>} />
      <div className="stats">
        <StatCard label="Total menu items" value={s.totalItems} />
        <StatCard label="Active menu items" value={s.activeItems} />
        <StatCard label="Pending orders" value={s.pendingOrders} />
        <StatCard label="Accepted orders" value={s.acceptedOrders} />
      </div>
      <div className="panels">
        <div className="panel">
          <h3>Orders this week</h3>
          <SimpleBarChart data={data?.last7Days ?? []} xKey="day" yKey="orders" />
        </div>
        <div className="panel">
          <h3>Subscription</h3>
          <p className="muted">
            Current plan: <b style={{ color: "var(--ink)", textTransform: "capitalize" }}>{s.plan}</b>
            {s.plan === "premium" && s.expiresAt ? ` (renews ${fmtDate(s.expiresAt)})` : ""}
          </p>
          <p className="muted">Active items: {s.activeCount} / {s.itemLimit ?? "Unlimited"}</p>
          {s.plan === "free" ? (
            <div className="plan">
              <h3>Go Premium</h3>
              <ul><li>Unlimited active items</li><li>Premium badge</li><li>Featured homepage placement</li></ul>
              <Button asChild size="sm"><Link href="/vendor/subscription">Upgrade to Premium</Link></Button>
            </div>
          ) : <div className="notice ok" style={{ marginTop: ".8rem" }}>You are on Premium.</div>}
        </div>
      </div>
      {s.pendingItems ? <div className="notice info">{s.pendingItems} of your items are waiting for admin approval.</div> : null}
    </>
  );
}
