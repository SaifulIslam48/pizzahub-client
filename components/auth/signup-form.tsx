"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api, uploadImage } from "@/lib/api";
import { dashboardPath } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { GoogleButton } from "./google-button";

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Errors = Partial<Record<"name" | "email" | "password" | "biz", string>>;

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");
    const biz = String(fd.get("biz") || "").trim();
    const file = fd.get("image") as File | null;

    const errs: Errors = {};
    if (name.length < 2) errs.name = "Name is required.";
    if (!EMAIL_RX.test(email)) errs.email = "Enter a valid email.";
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) errs.password = "Min 6 characters with one uppercase and one lowercase letter.";
    if (role === "vendor" && biz.length < 2) errs.biz = "Business name is required for vendors.";
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error("Please fix the highlighted fields.");

    setLoading(true);
    const { error } = await authClient.signUp.email({ name, email, password, role, businessName: role === "vendor" ? biz : undefined });
    if (error) {
      setLoading(false);
      return toast.error(error.message || "Could not create your account.");
    }

    if (file && file.size > 0) {
      try {
        const url = await uploadImage(file);
        await api("/api/me", { method: "PATCH", body: { image: url } });
      } catch (err) {
        toast.warning((err as Error).message + " You can add a photo later in Profile Settings.");
      }
    }
    toast.success("Account created. Redirecting to your dashboard...");
    router.replace(dashboardPath(role));
    router.refresh();
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <h2>Create account</h2>
        <p>Join as a customer or a restaurant owner.</p>
        <form onSubmit={onSubmit} noValidate>
          <Field label="Full name" error={errors.name}><Input name="name" autoComplete="name" /></Field>
          <Field label="Email" error={errors.email}><Input type="email" name="email" autoComplete="email" /></Field>
          <Field label="Password" error={errors.password} hint="Min 6 characters, one uppercase and one lowercase letter."><Input type="password" name="password" autoComplete="new-password" /></Field>
          <Field label="Profile image (optional)"><Input type="file" name="image" accept="image/*" /></Field>
          <div className="field">
            <label>Account role</label>
            <div className="roles">
              <label className={role === "customer" ? "on" : ""}><input type="radio" name="role" checked={role === "customer"} onChange={() => setRole("customer")} /> Customer</label>
              <label className={role === "vendor" ? "on" : ""}><input type="radio" name="role" checked={role === "vendor"} onChange={() => setRole("vendor")} /> Vendor (Owner)</label>
            </div>
          </div>
          {role === "vendor" ? <Field label="Business name" error={errors.biz}><Input name="biz" /></Field> : null}
          <Button size="block" disabled={loading}>{loading ? "Creating account..." : "Sign Up"}</Button>
        </form>
        <div className="div">or</div>
        <GoogleButton role={role} />
        <p style={{ textAlign: "center", marginTop: "1.2rem", fontSize: ".9rem" }}>
          Already have an account? <Link href="/signin" className="link">Sign in</Link>
        </p>
        <p className="muted" style={{ textAlign: "center", fontSize: ".8rem", marginTop: ".8rem" }}>Admin accounts cannot be created here.</p>
      </div>
    </div>
  );
}
