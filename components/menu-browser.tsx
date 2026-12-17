"use client";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useApi, useDebounced } from "@/hooks/use-api";
import { CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ItemCard } from "./item-card";
import { EmptyState, ErrorState, GridSkeleton } from "./states";
import type { MenuItem, Paged } from "@/types";

type Meta = { categories: string[]; locations: string[] };

export function MenuBrowser() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState(sp.get("search") || "");
  const [category, setCategory] = useState(sp.get("category") || "");
  const [location, setLocation] = useState(sp.get("location") || "");
  const [sort, setSort] = useState(sp.get("sort") || "");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [page, setPage] = useState(Number(sp.get("page")) || 1);

  const dSearch = useDebounced(search);
  const dMin = useDebounced(minPrice, 500);
  const dMax = useDebounced(maxPrice, 500);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (dSearch.trim()) p.set("search", dSearch.trim());
    if (category) p.set("category", category);
    if (location) p.set("location", location);
    if (sort) p.set("sort", sort);
    if (dMin) p.set("minPrice", dMin);
    if (dMax) p.set("maxPrice", dMax);
    if (page > 1) p.set("page", String(page));
    return p.toString();
  }, [dSearch, category, location, sort, dMin, dMax, page]);

  useEffect(() => {
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [query, pathname, router]);

  const { data: meta } = useApi<Meta>("/api/menu/meta", { auth: false });
  const { data, loading, error, reload } = useApi<Paged<MenuItem>>(`/api/menu?${query}${query ? "&" : ""}limit=12`, { auth: false });

  const reset = () => setPage(1);
  const clearAll = () => {
    setSearch(""); setCategory(""); setLocation(""); setSort(""); setMinPrice(""); setMaxPrice(""); setPage(1);
  };

  return (
    <div className="container">
      <div className="head">
        <span className="eyebrow">Menu</span>
        <h2>Browse Menu</h2>
        <p className="muted">Approved and active items from every vendor. No login needed to browse.</p>
      </div>

      <div className="toolbar adv">
        <Input placeholder="Search name, description, vendor..." value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} aria-label="Search menu" />
        <Select value={category} onChange={(e) => { setCategory(e.target.value); reset(); }} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={location} onChange={(e) => { setLocation(e.target.value); reset(); }} aria-label="Location">
          <option value="">All locations</option>
          {meta?.locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => { setSort(e.target.value); reset(); }} aria-label="Sort by price">
          <option value="">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </Select>
        <Input type="number" min={0} placeholder="Min $" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); reset(); }} aria-label="Minimum price" />
        <Input type="number" min={0} placeholder="Max $" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); reset(); }} aria-label="Maximum price" />
      </div>

      <div className="chips">
        {["All", ...CATEGORIES].map((c) => {
          const val = c === "All" ? "" : c;
          return (
            <button key={c} type="button" className={`chip ${category === val ? "on" : ""}`} onClick={() => { setCategory(val); reset(); }}>
              {c}
            </button>
          );
        })}
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : (
        <>
          <div className="grid">
            {loading ? (
              <GridSkeleton />
            ) : data?.items.length ? (
              data.items.map((i) => <ItemCard key={i.id} item={i} />)
            ) : (
              <div className="empty">
                <h3>No pizzas found</h3>
                <p>Try a different name, category, price range or location.</p>
                <div style={{ marginTop: "1rem" }}><Button size="sm" variant="outline" onClick={clearAll}>Clear filters</Button></div>
              </div>
            )}
          </div>
          {data && data.pages > 1 ? (
            <div className="pager">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="muted">Page {data.page} of {data.pages} &bull; {data.total} items</span>
              <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
