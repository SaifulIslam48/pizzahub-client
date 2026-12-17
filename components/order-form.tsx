"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

type Errors = Partial<Record<"deliveryDate" | "deliveryAddress" | "quantity" | "message", string>>;
const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function OrderForm({ itemId, price }: { itemId: string; price: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [qty, setQty] = useState(1);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const deliveryDate = String(fd.get("deliveryDate") || "");
    const deliveryAddress = String(fd.get("deliveryAddress") || "").trim();
    const message = String(fd.get("message") || "").trim();

    const errs: Errors = {};
    if (!deliveryDate) errs.deliveryDate = "Choose a delivery date.";
    else if (deliveryDate < localToday()) errs.deliveryDate = "Delivery date cannot be in the past.";
    if (deliveryAddress.length < 5) errs.deliveryAddress = "Address is required (min 5 characters).";
    if (qty < 1 || qty > 10) errs.quantity = "Quantity must be 1-10.";
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error("Please fix the highlighted fields.");

    setLoading(true);
    try {
      await api("/api/orders", { method: "POST", body: { itemId, deliveryDate, deliveryAddress, message, quantity: qty } });
      toast.success("Order submitted. Waiting for the vendor to accept.");
      router.push("/customer/orders");
    } catch (err) {
      const e = err as ApiError;
      if (e.errors) setErrors(e.errors as Errors);
      toast.error(e.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="row2">
        <Field label="Delivery date" error={errors.deliveryDate}><Input type="date" name="deliveryDate" min={localToday()} /></Field>
        <Field label="Quantity" error={errors.quantity}><Input type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></Field>
      </div>
      <Field label="Delivery address" error={errors.deliveryAddress}><Input name="deliveryAddress" autoComplete="street-address" /></Field>
      <Field label="Additional message / special instructions" error={errors.message}><Textarea name="message" rows={3} maxLength={500} /></Field>
      <Button size="block" disabled={loading}>{loading ? "Processing..." : `Order Now — ${money(price * (qty || 1))}`}</Button>
    </form>
  );
}
