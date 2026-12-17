"use client";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function GoogleButton({ role, next }: { role?: "vendor" | "customer"; next?: string | null }) {
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    if (role) document.cookie = `ph_role=${role}; path=/; max-age=600; SameSite=Lax`;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: next ? `/auth/redirect?next=${encodeURIComponent(next)}` : "/auth/redirect",
      errorCallbackURL: "/signin",
    });
    if (error) {
      toast.error(error.message || "Google sign in failed");
      setBusy(false);
    }
  };

  return (
    <Button type="button" size="block" className="gbtn" onClick={go} disabled={busy}>
      {busy ? "Redirecting..." : "Continue with Google"}
    </Button>
  );
}
