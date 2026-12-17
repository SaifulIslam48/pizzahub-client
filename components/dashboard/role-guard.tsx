import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";
import type { Role } from "@/lib/constants";
import { DashboardShell } from "./shell";
import { Button } from "@/components/ui/button";

export async function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect(`/signin?callbackUrl=/${role}`);
  const user = session.user as typeof session.user & { role?: string; isBlocked?: boolean };

  if (user.isBlocked) {
    return (
      <div className="container perm">
        <div className="big">!</div>
        <h2>Account blocked</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.4rem" }}>Your account has been blocked by an administrator. Please contact support.</p>
        <Button asChild><Link href="/">Back to Home</Link></Button>
      </div>
    );
  }
  if (user.role !== role) {
    return (
      <div className="container perm">
        <div className="big">403</div>
        <h2>Access denied</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.4rem" }}>You do not have permission to open this dashboard.</p>
        <Button asChild><Link href={dashboardPath(user.role)}>Go to my dashboard</Link></Button>
      </div>
    );
  }
  return <DashboardShell role={role} name={user.name}>{children}</DashboardShell>;
}
