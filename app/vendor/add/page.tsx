import { PageHeader } from "@/components/dashboard/shell";
import { ItemForm } from "@/components/vendor/item-form";

export default function AddItemPage() {
  return (
    <>
      <PageHeader title="Add Menu Item" subtitle="New items stay Pending until an admin approves them." />
      <ItemForm />
    </>
  );
}
