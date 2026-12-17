"use client";
import { useApi } from "@/hooks/use-api";
import { fmtDate, money } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import type { Transaction } from "@/types";

export default function Transactions() {
  const { data, loading, error, reload } = useApi<{ transactions: Transaction[] }>("/api/admin/transactions");
  const transactions = data?.transactions ?? [];
  return (
    <>
      <PageHeader title="Transactions" subtitle="Read-only. Payment records cannot be edited by admins." />
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !transactions.length ? <EmptyState title="No transactions yet" /> : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Vendor</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{t.vendor?.businessName}<div className="muted" style={{ fontSize: ".78rem" }}>{t.vendor?.email}</div></td>
                  <td style={{ textTransform: "capitalize" }}>{t.plan}</td><td>{money(t.amount, t.currency)}</td><td><StatusBadge status={t.status} /></td><td>{fmtDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
