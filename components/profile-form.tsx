"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api, uploadImage, ApiError } from "@/lib/api";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Loader, ErrorState } from "@/components/states";
import { PageHeader } from "@/components/dashboard/shell";
import type { Me } from "@/types";

export function ProfileForm() {
  const { data, loading, error, reload } = useApi<{ user: Me }>("/api/me");
  const me = data?.user;
  const { refetch } = authClient.useSession();
  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (me) {
      setName(me.name);
      setBiz(me.businessName || "");
      setImage(me.image);
    }
  }, [me]);

  if (loading) return <Loader />;
  if (error || !me) return <ErrorState message={error?.message || "Could not load profile"} onRetry={reload} />;

  const onFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      setImage(await uploadImage(file));
      toast.success("Image uploaded. Click Save Changes to apply it.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Name is required.";
    if (me.role === "vendor" && biz.trim().length < 2) errs.businessName = "Business name is required.";
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error("Please fix the highlighted fields.");

    setSaving(true);
    try {
      await api("/api/me", { method: "PATCH", body: { name, image, ...(me.role === "vendor" ? { businessName: biz } : {}) } });
      await refetch();
      toast.success("Profile updated.");
      reload();
    } catch (err) {
      const ae = err as ApiError;
      if (ae.errors) setErrors(ae.errors);
      toast.error(ae.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile Settings" subtitle="Update your name and profile image. Role and subscription cannot be changed here." />
      <div className="panel" style={{ maxWidth: 620 }}>
        <div className="profile-head">
          <div className="avatar">{image ? <img src={image} alt={me.name} /> : me.name[0]?.toUpperCase()}</div>
          <div>
            <b>{me.name}</b>
            <div className="muted" style={{ textTransform: "capitalize", fontSize: ".9rem" }}>{me.role}{me.role === "vendor" ? ` • ${me.subscriptionPlan} plan` : ""}</div>
          </div>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <Field label="Full name" error={errors.name}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><Input value={me.email} disabled readOnly /></Field>
          {me.role === "vendor" ? <Field label="Business name" error={errors.businessName}><Input value={biz} onChange={(e) => setBiz(e.target.value)} /></Field> : null}
          <Field label="Profile image (optional)" hint={uploading ? "Uploading..." : "JPG or PNG, up to 4 MB"}>
            <Input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
          </Field>
          {image ? <Button type="button" variant="outline" size="sm" onClick={() => setImage(null)} style={{ marginBottom: "1rem" }}>Remove image</Button> : null}
          <div><Button disabled={saving || uploading}>{saving ? "Saving..." : "Save Changes"}</Button></div>
        </form>
      </div>
    </>
  );
}
