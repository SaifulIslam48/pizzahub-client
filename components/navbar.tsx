"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath } from "@/lib/utils";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const role = user?.role as string | undefined;
  const dash = dashboardPath(role);

  useEffect(() => setOpen(false), [pathname]);

  const links: [string, string][] = [["/", "Home"], ["/menu", "Browse Menu"]];
  if (user) links.push([dash, "Dashboard"]);
  const isOn = (h: string) => (h === "/" ? pathname === "/" : pathname.startsWith(h));

  const logout = async () => {
    await authClient.signOut();
    clearToken();
    toast.success("You have been logged out.");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="nav">
      <div className="container">
        <Logo />
        <nav className={`links ${open ? "open" : ""}`} aria-label="Main">
          {links.map(([h, t]) => (
            <Link key={h} href={h} className={isOn(h) ? "on" : ""}>{t}</Link>
          ))}
        </nav>
        <div className="acts">
          <ThemeToggle />
          {isPending ? null : !user ? (
            <>
              <Button asChild variant="outline" size="sm"><Link href="/signin">Sign In</Link></Button>
              <Button asChild size="sm"><Link href="/signup">Sign Up</Link></Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="avatar-btn" aria-label="Open profile menu">
                  <span className="avatar">{user.image ? <img src={user.image} alt={user.name} /> : user.name[0]?.toUpperCase()}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <div className="who">
                  <b>{user.name}</b>
                  <br />
                  <span className="muted" style={{ fontSize: ".82rem", textTransform: "capitalize" }}>{role}</span>
                </div>
                <DropdownMenuItem asChild><Link href={dash}>Dashboard</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href={`${dash}/profile`}>Profile Settings</Link></DropdownMenuItem>
                <DropdownMenuItem onSelect={logout}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <button className="burger" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>&#9776;</button>
        </div>
      </div>
    </header>
  );
}
