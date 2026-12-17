import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function Loader({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="loader" role="status">
      <div className="spin" />
      <p className="muted">{text}</p>
    </div>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} />
      ))}
    </>
  );
}

export function EmptyState({ title, text, href, cta }: { title: string; text?: string; href?: string; cta?: string }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {href && cta ? (
        <div style={{ marginTop: "1rem" }}>
          <Button asChild size="sm"><Link href={href}>{cta}</Link></Button>
        </div>
      ) : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-box">
      <div className="notice err" style={{ display: "inline-block" }}>{message}</div>
      {onRetry ? (
        <div>
          <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>
        </div>
      ) : null}
    </div>
  );
}
