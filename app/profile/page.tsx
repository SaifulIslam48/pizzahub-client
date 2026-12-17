import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";

export default async function ProfileRedirect() {
  const session = await getSession();
  if (!session) redirect("/signin?callbackUrl=/profile");
  redirect(`${dashboardPath(session.user.role)}/profile`);
}
