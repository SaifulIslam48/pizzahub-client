"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { SIDEBAR_NAV, type Role } from "@/lib/constants";

export function DashboardShell({ role, name, children }: { role: Role; name: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const base = `/${role}`;
  return (
    <div className="dash">
      <aside className="side">
        <Logo size={24} />
        {SIDEBAR_NAV[role].map(([suffix, label]) => {
          const href = base + suffix;
          const on = suffix === "" ? pathname === base : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`sl ${on ? "on" : ""}`}>{label}</Link>
          );
        })}
        <div className="role">Signed in as <b>{name}</b><br />Role: {role}</div>
      </aside>
      <div className="dmain">{children}</div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="dtop">
      <div>
        <h2>{title}</h2>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
