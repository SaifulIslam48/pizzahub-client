"use client";
import { useApi } from "@/hooks/use-api";
import { ItemCard } from "./item-card";
import { EmptyState, ErrorState, GridSkeleton } from "./states";
import type { MenuItem } from "@/types";

export function FeaturedItems() {
  const { data, loading, error, reload } = useApi<{ items: MenuItem[] }>("/api/menu/featured?limit=6", { auth: false });
  const items = data?.items ?? [];
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  return (
    <div className="grid">
      {loading ? <GridSkeleton /> : items.length ? items.map((i) => <ItemCard key={i.id} item={i} />) : <EmptyState title="No featured items yet" text="Approved items from vendors will appear here." />}
    </div>
  );
}
