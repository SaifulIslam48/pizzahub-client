import { EditItem } from "@/components/vendor/edit-item";

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditItem id={id} />;
}
