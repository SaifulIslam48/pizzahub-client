"use client";
import { useApi } from "@/hooks/use-api";
import { PageHeader } from "@/components/dashboard/shell";
import { ErrorState, Loader } from "@/components/states";
import { ItemForm } from "./item-form";
import type { MenuItem } from "@/types";

export function EditItem({ id }: { id: string }) {
  const { data, loading, error, reload } = useApi<{ item: MenuItem }>(`/api/vendor/items/${id}`);
  const item = data?.item;
  return (
    <>
      <PageHeader title="Edit Menu Item" subtitle="Saving sends the item back to review." />
      {loading ? <Loader /> : error || !item ? <ErrorState message={error?.message || "Item not found"} onRetry={reload} /> : <ItemForm item={item} />}
    </>
  );
}
