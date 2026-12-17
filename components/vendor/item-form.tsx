"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError, uploadImage } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import type { MenuItem } from "@/types";

type Errors = Partial<Record<"itemName" | "category" | "description" | "price" | "location" | "images", string>>;

export function ItemForm({ item }: { item?: MenuItem }) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(item?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    if (images.length + files.length > 5) return toast.error("You can upload up to 5 images.");
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadImage(f));
      setImages((prev) => [...prev, ...urls]);
      setErrors((e) => ({ ...e, images: undefined }));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      itemName: String(fd.get("itemName") || "").trim(),
      category: String(fd.get("category") || ""),
      description: String(fd.get("description") || "").trim(),
      price: Number(fd.get("price")),
      location: String(fd.get("location") || "").trim(),
      images,
    };
    const errs: Errors = {};
    if (body.itemName.length < 2) errs.itemName = "Item name is required.";
    if (body.description.length < 10) errs.description = "Description is required (min 10 characters).";
    if (!(body.price > 0)) errs.price = "Enter a price above 0.";
    if (body.location.length < 2) errs.location = "Location is required.";
    if (!images.length) errs.images = "Please upload at least one image.";
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error("Please fill in all required fields.");

    setSaving(true);
    try {
      await api(item ? `/api/vendor/items/${item.id}` : "/api/vendor/items", { method: item ? "PUT" : "POST", body });
      toast.success(item ? "Item updated. It will be reviewed again by an admin." : "Item submitted. It is Pending until an admin approves it.");
      router.push("/vendor/items");
      router.refresh();
    } catch (err) {
      const ae = err as ApiError;
      if (ae.errors) setErrors(ae.errors as Errors);
      if (ae.code === "PLAN_LIMIT") toast.error(ae.message, { action: { label: "Upgrade", onClick: () => router.push("/vendor/subscription") } });
      else toast.error(ae.message);
      setSaving(false);
    }
  };

  return (
    <div className="panel" style={{ maxWidth: 760 }}>
      <form onSubmit={onSubmit} noValidate>
        <div className="row2">
          <Field label="Item name" error={errors.itemName}><Input name="itemName" defaultValue={item?.itemName} /></Field>
          <Field label="Category" error={errors.category}>
            <Select name="category" defaultValue={item?.category ?? CATEGORIES[0]}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</Select>
          </Field>
        </div>
        <Field label="Description" error={errors.description}><Textarea name="description" rows={3} defaultValue={item?.description} /></Field>
        <div className="row2">
          <Field label="Price (USD)" error={errors.price}><Input type="number" step="0.01" min="0.01" name="price" defaultValue={item?.price} /></Field>
          <Field label="Location (area / city)" error={errors.location}><Input name="location" placeholder="e.g. Dhaka - Gulshan" defaultValue={item?.location} /></Field>
        </div>
        <Field label="Item images (required, uploaded via ImgBB)" error={errors.images} hint={uploading ? "Uploading..." : "Up to 5 images, 4 MB each"}>
          <Input type="file" accept="image/*" multiple onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} disabled={uploading} />
        </Field>
        {images.length ? (
          <div className="prev-grid" style={{ marginBottom: "1rem" }}>
            {images.map((src, i) => (
              <div className="prev" key={src}>
                <img src={src} alt={`Upload ${i + 1}`} />
                <button type="button" aria-label="Remove image" onClick={() => setImages((p) => p.filter((_, x) => x !== i))}>×</button>
              </div>
            ))}
          </div>
        ) : null}
        <Button disabled={saving || uploading}>{saving ? "Saving..." : item ? "Update Item" : "Save Item"}</Button>
      </form>
    </div>
  );
}
