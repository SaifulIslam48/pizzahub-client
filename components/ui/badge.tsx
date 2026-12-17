import { capitalize } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  return <span className={`st s-${status}`}>{capitalize(status)}</span>;
}
