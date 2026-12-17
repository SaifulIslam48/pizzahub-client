import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPath, safeNext } from "@/lib/utils";

export default async function AuthRedirect({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/signin");
  const { next } = await searchParams;
  redirect(safeNext(next) ?? dashboardPath(session.user.role));
}
