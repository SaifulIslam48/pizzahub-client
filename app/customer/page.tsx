"use client";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import { PageHeader } from "@/components/dashboard/shell";
import { SimplePieChart } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { ErrorState, Loader } from "@/components/states";
import { Button } from "@/components/ui/button";

type Stats = { total: number; pending: number; accepted: number; rejected: number; cancelled: number };

export default function CustomerOverview() {
  const { data, loading, error, reload } = useApi<{ stats: Stats }>("/api/orders/stats");
  const s = data?.stats;
  if (loading) return <Loader text="Loading dashboard..." />;
  if (error || !s) return <ErrorState message={error?.message || "Could not load dashboard"} onRetry={reload} />;
  const chart = [
    { status: "Pending", count: s.pending }, { status: "Accepted", count: s.accepted },
    { status: "Rejected", count: s.rejected }, { status: "Cancelled", count: s.cancelled },
  ];
  return (
    <>
      <PageHeader title="Customer Overview" subtitle="Track your orders at a glance." action={<Button asChild size="sm"><Link href="/menu">Order Pizza</Link></Button>} />
      <div className="stats">
        <StatCard label="Total orders" value={s.total} />
        <StatCard label="Pending" value={s.pending} />
        <StatCard label="Accepted" value={s.accepted} />
        <StatCard label="Rejected" value={s.rejected} />
      </div>
      <div className="panel" style={{ maxWidth: 560 }}>
        <h3>Orders by status</h3>
        <SimplePieChart data={chart} nameKey="status" valueKey="count" />
      </div>
    </>
  );
}
