"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, safeNext } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "./google-button";

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const target = safeNext(next);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");
    const errs = { email: EMAIL_RX.test(email) ? undefined : "Enter a valid email.", password: password ? undefined : "Password is required." };
    setErrors(errs);
    if (errs.email || errs.password) return toast.error("Please fix the highlighted fields.");

    setLoading(true);
    const { data, error } = await authClient.signIn.email({ email, password });
    if (error || !data) {
      setLoading(false);
      return toast.error(error?.message || "Invalid email or password.");
    }
    const role = (data.user as { role?: string }).role;
    toast.success("Signed in successfully. Redirecting...");
    router.replace(target ?? dashboardPath(role));
    router.refresh();
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <h2>Welcome back</h2>
        <p>Sign in to order pizza, manage your menu or run the platform.</p>
        <form onSubmit={onSubmit} noValidate>
          <Field label="Email" error={errors.email}><Input type="email" name="email" autoComplete="email" /></Field>
          <Field label="Password" error={errors.password}><Input type="password" name="password" autoComplete="current-password" /></Field>
          <Button size="block" disabled={loading}>{loading ? "Signing in..." : "Sign In"}</Button>
        </form>
        <div className="div">or</div>
        <GoogleButton next={target} />
        <p style={{ textAlign: "center", marginTop: "1.2rem", fontSize: ".9rem", color: "var(--ink)" }}>
          New here? <Link href="/signup" className="link">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
