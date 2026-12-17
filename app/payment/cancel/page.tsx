import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PaymentCancel() {
  return (
    <div className="center-page">
      <div className="detail-box" style={{ padding: "2.5rem", maxWidth: 520, margin: "auto", display: "block" }}>
        <div className="big">!</div>
        <h2>Payment cancelled</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.4rem" }}>No charge was made. You can try the upgrade again at any time.</p>
        <Button asChild><Link href="/vendor/subscription">Try Again</Link></Button>
      </div>
    </div>
  );
}
