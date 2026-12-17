"use client";
import { useApi } from "@/hooks/use-api";
import { money } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { SimpleBarChart, SimplePieChart } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { ErrorState, Loader } from "@/components/states";

type Stats = {
  stats: {
    totalUsers: number; vendors: number; customers: number; totalItems: number; pendingItems: number; totalTransactions: number; revenue: number;
  };
  itemsByStatus: { name: string; value: number }[]; usersByRole: { name: string; value: number }[];
};

export default function AdminOverview() {
  const { data, loading, error, reload } = useApi<Stats>("/api/admin/stats");
  const s = data?.stats;
  if (loading) return <Loader text="Loading dashboard..." />;
  if (error || !s) return <ErrorState message={error?.message || "Could not load dashboard"} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Admin Overview" subtitle="Platform health at a glance." />
      <div className="stats six">
        <StatCard label="Registered users" value={s.totalUsers} />
        <StatCard label="Vendors" value={s.vendors} />
        <StatCard label="Customers" value={s.customers} />
        <StatCard label="Total menu items" value={s.totalItems} />
        <StatCard label="Pending menu items" value={s.pendingItems} />
        <StatCard label="Total transactions" value={s.totalTransactions} />
      </div>
      <div className="panels">
        <div className="panel"><h3>Menu items by status</h3><SimpleBarChart data={data.itemsByStatus} xKey="name" yKey="value" /></div>
        <div className="panel"><h3>Users by role</h3><SimplePieChart data={data.usersByRole} nameKey="name" valueKey="value" /></div>
      </div>
      <div className="panel"><h3>Revenue</h3><p className="muted">{money(s.revenue)} from paid subscriptions</p></div>
    </>
  );
}
