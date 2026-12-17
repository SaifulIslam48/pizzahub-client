"use client";
import { useState } from "react";
import { useApi, useDebounced } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { act } from "@/lib/run";
import { PageHeader } from "@/components/dashboard/shell";
import { EmptyState, ErrorState, Loader } from "@/components/states";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { fmtDate } from "@/lib/utils";
import { useConfirm } from "@/components/confirm-provider";
import type { AdminUser } from "@/types";

export default function ManageUsers() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const q = useDebounced(search);
  const params = new URLSearchParams();
  if (q.trim()) params.set("search", q.trim());
  if (role) params.set("role", role);
  const { data, loading, error, reload } = useApi<{ users: AdminUser[] }>(`/api/admin/users?${params}`);
  const users = data?.users ?? [];
  const confirm = useConfirm();
  const [view, setView] = useState<AdminUser | null>(null);

  const toggle = async (u: AdminUser) => {
    const blocking = !u.isBlocked;
    if (!(await confirm({ title: blocking ? "Block user?" : "Unblock user?", text: blocking ? `${u.name} will be signed out and cannot use protected features.` : `${u.name} will regain access.`, confirmText: blocking ? "Block" : "Unblock", danger: blocking }))) return;
    if (await act(() => api(`/api/admin/users/${u.id}/block`, { method: "PATCH", body: { isBlocked: blocking } }), blocking ? "User blocked." : "User unblocked.")) reload();
  };

  return (
    <>
      <PageHeader title="Manage Users" subtitle="Blocked users cannot use protected features." />
      <div className="toolbar" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <Input placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
        <Select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option><option value="vendor">vendor</option><option value="customer">customer</option><option value="admin">admin</option>
        </Select>
      </div>
      {loading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={reload} /> : !users.length ? <EmptyState title="No users match" /> : (
        <div className="panel tw">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><b>{u.name}</b></td><td>{u.email}</td><td style={{ textTransform: "capitalize" }}>{u.role}</td>
                  <td><StatusBadge status={u.isBlocked ? "blocked" : "active"} /></td>
                  <td className="acts">
                    <Button size="sm" variant="outline" onClick={() => setView(u)}>Details</Button>
                    {u.role === "admin" ? null : <Button size="sm" variant={u.isBlocked ? "default" : "destructive"} onClick={() => toggle(u)}>{u.isBlocked ? "Unblock" : "Block"}</Button>}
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
              <DialogTitle>{view.name}</DialogTitle>
              <dl className="kv">
                <dt>Email</dt><dd>{view.email}</dd><dt>Role</dt><dd style={{ textTransform: "capitalize" }}>{view.role}</dd>
                {view.role === "vendor" ? <><dt>Business</dt><dd>{view.businessName || "—"}</dd><dt>Plan</dt><dd style={{ textTransform: "capitalize" }}>{view.subscriptionPlan}</dd></> : null}
                <dt>Joined</dt><dd>{fmtDate(view.createdAt)}</dd><dt>Status</dt><dd><StatusBadge status={view.isBlocked ? "blocked" : "active"} /></dd>
              </dl>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
