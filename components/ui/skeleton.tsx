import { cn } from "@/lib/utils";

export const Skeleton = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <div className={cn("skel", className)} style={style} />
);
