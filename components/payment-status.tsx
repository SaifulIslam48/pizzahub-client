"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";

type Status = { status: "pending" | "paid" | "failed"; amount: number; premiumActive: boolean };

export function PaymentStatus() {
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!sessionId) return setError("Missing payment session.");
    let stop = false, tries = 0;
    const tick = async () => {
      try {
        const s = await api<Status>(`/api/payments/status?session_id=${encodeURIComponent(sessionId)}`);
        if (stop) return;
        setState(s);
        if (s.status === "pending" && ++tries < 20) setTimeout(tick, 2000);
        else if (s.status === "pending") setTimedOut(true);
      } catch (e) {
        if (!stop) setError((e as ApiError).message);
      }
    };
    tick();
    return () => { stop = true; };
  }, [sessionId]);

  const paid = state?.status === "paid" && state.premiumActive;
  return (
    <div className="center-page">
      <div className="detail-box" style={{ padding: "2.5rem", maxWidth: 520, margin: "auto", display: "block" }}>
        <div className="big" style={{ color: paid ? "#1E6B49" : undefined }}>{paid ? "✓" : error || state?.status === "failed" ? "!" : "…"}</div>
        <h2>{paid ? "Premium is active" : error || state?.status === "failed" ? "Payment problem" : "Confirming your payment"}</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.4rem" }}>
          {error ? error : paid ? "Thank you! Your Premium plan was confirmed by Stripe." : state?.status === "failed" ? "The payment did not go through. No Premium was activated." : timedOut ? "Still waiting for Stripe's confirmation. Premium will activate automatically once it arrives — check your Subscription page in a minute." : "Premium activates only after Stripe's verified webhook arrives. This usually takes a few seconds."}
        </p>
        {!paid && !error && state?.status === "pending" ? <div className="notice info">Transaction status: <b>Pending</b></div> : null}
        <Button asChild variant={paid ? "default" : "outline"}><Link href="/vendor/subscription">Back to Subscription</Link></Button>
      </div>
    </div>
  );
}
