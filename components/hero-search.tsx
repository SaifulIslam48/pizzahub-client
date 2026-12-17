"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const { data } = useApi<{ locations: string[] }>("/api/menu/meta", { auth: false });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("search", q.trim());
    if (loc) p.set("location", loc);
    router.push(`/menu${p.toString() ? `?${p}` : ""}`);
  };

  return (
    <form className="search" onSubmit={submit}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pizzas, sides or drinks" aria-label="Search menu" />
      <select value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location">
        <option value="">All locations</option>
        {data?.locations.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
      <Button type="submit">Search</Button>
    </form>
  );
}
