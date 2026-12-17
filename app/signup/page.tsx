import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";
import { SignUpForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Sign Up" };

export default async function SignUpPage() {
  const session = await getSession();
  if (session) redirect(dashboardPath(session.user.role));
  return <SignUpForm />;
}
