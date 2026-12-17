import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="center-page">
      <div>
        <div className="big">404</div>
        <h2>This slice went missing</h2>
        <p className="muted" style={{ margin: ".6rem 0 1.5rem" }}>The page you are looking for does not exist or has moved.</p>
        <Button asChild><Link href="/">Back to Home</Link></Button>
      </div>
    </div>
  );
}
