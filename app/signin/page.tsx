import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPath } from "@/lib/utils";
import { SignInForm } from "@/components/auth/signin-form";

export const metadata: Metadata = { title: "Sign In" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const session = await getSession();
  if (session) redirect(dashboardPath(session.user.role));
  const { callbackUrl } = await searchParams;
  return <SignInForm next={callbackUrl} />;
}
