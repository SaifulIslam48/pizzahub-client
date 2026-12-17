"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="center-page">
      <div>
        <div className="big">!</div>
        <h2>Something went wrong</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.5rem" }}>{error.message || "An unexpected error occurred."}</p>
        <div style={{ display: "flex", gap: ".6rem", justifyContent: "center" }}>
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline"><Link href="/">Back to Home</Link></Button>
        </div>
      </div>
    </div>
  );
}
