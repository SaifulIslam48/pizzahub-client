import { cn } from "@/lib/utils";

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("field", error && "invalid", className)}>
      <label>{label}</label>
      {children}
      {error ? <div className="err show">{error}</div> : null}
      {hint && !error ? <div className="hint">{hint}</div> : null}
    </div>
  );
}
