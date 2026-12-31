"use client";
/* Shop grid + filter sidebar (URL-driven so filters are shareable and server-rendered) */
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useMemo } from "react";
import ProductCard from "@/components/product-card";
import { Icons } from "@/components/icons";
import type { SerializedProduct } from "@/lib/cms";

type Option = { key: string; name: string; count: number };

export default function ShopClient({
  products, categories, collections, active,
}: {
  products: SerializedProduct[];
  categories: Option[];
  collections: Option[];
  active: { cat: string; col: string; tag: string; q: string; sort: string; onsale: boolean; stock: boolean; pmin: string; pmax: string };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const setParam = useCallback((key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.push(`/shop?${next.toString()}`, { scroll: false });
  }, [params, router]);

  const chips = useMemo(() => {
    const c: [string, string][] = [];
    if (active.q) c.push(["q", `“${active.q}”`]);
    if (active.cat) c.push(["cat", categories.find((x) => x.key === active.cat)?.name ?? active.cat]);
    if (active.col) c.push(["col", collections.find((x) => x.key === active.col)?.name ?? active.col]);
    if (active.tag) c.push(["tag", active.tag]);
    if (active.onsale) c.push(["onsale", "On sale"]);
    if (active.stock) c.push(["stock", "In stock"]);
    if (active.pmin || active.pmax) c.push(["price", `${active.pmin ? `Rs ${active.pmin}` : "—"} to ${active.pmax ? `Rs ${active.pmax}` : "—"}`]);
    return c;
  }, [active, categories, collections]);

  const hasFilters = chips.length > 0;

  return (
    <div className="grid lg:grid-cols-[250px_1fr] gap-12 items-start">
      <button className="btn btn-sm lg:hidden mb-4" onClick={() => setFiltersOpen(!filtersOpen)}>
        <Icons.filter /> Filters
      </button>

      <aside className={`${filtersOpen ? "block" : "hidden"} lg:block lg:sticky lg:top-[96px]`} aria-label="Filters">
        <div className="flex items-center justify-between mb-3">
          <span className="eyebrow">Filter</span>
          {hasFilters && (
            <button className="text-[0.72rem] tracking-[0.1em] uppercase text-mocha/60 hover:text-mocha" onClick={() => router.push("/shop")}>
              Clear all
            </button>
          )}
        </div>

        <div className="border-b border-mocha/10 py-5">
          <div className="text-[0.68rem] font-medium tracking-[0.26em] uppercase mb-4">Category</div>
          <div className="grid gap-2">
            {categories.map((c) => (
              <label key={c.key} className="check">
                <input type="checkbox" checked={active.cat === c.key} onChange={() => setParam("cat", active.cat === c.key ? null : c.key)} />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-b border-mocha/10 py-5">
          <div className="text-[0.68rem] font-medium tracking-[0.26em] uppercase mb-4">Collection</div>
          <div className="grid gap-2">
            {collections.map((c) => (
              <label key={c.key} className="check">
                <input type="checkbox" checked={active.col === c.key} onChange={() => setParam("collection", active.col === c.key ? null : c.key)} />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-b border-mocha/10 py-5">
          <div className="text-[0.68rem] font-medium tracking-[0.26em] uppercase mb-4">Price (Rs)</div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setParam("pmin", String(fd.get("pmin") || "") || null);
              setParam("pmax", String(fd.get("pmax") || "") || null);
            }}
          >
            <input name="pmin" type="number" min="0" placeholder="Min" defaultValue={active.pmin} aria-label="Minimum price" className="input !py-2 text-sm" />
            <span className="text-mocha/50">—</span>
            <input name="pmax" type="number" min="0" placeholder="Max" defaultValue={active.pmax} aria-label="Maximum price" className="input !py-2 text-sm" />
            <button className="btn btn-sm !px-4 !py-2">Go</button>
          </form>
        </div>

        <div className="border-b border-mocha/10 py-5">
          <div className="text-[0.68rem] font-medium tracking-[0.26em] uppercase mb-4">Availability</div>
          <div className="grid gap-2">
            <label className="check"><input type="checkbox" checked={active.stock} onChange={() => setParam("stock", active.stock ? null : "1")} /><span>In stock only</span></label>
            <label className="check"><input type="checkbox" checked={active.onsale} onChange={() => setParam("onsale", active.onsale ? null : "1")} /><span>On sale</span></label>
          </div>
        </div>

        <div className="py-5">
          <div className="text-[0.68rem] font-medium tracking-[0.26em] uppercase mb-4">Tags</div>
          <div className="grid gap-2">
            {["futuristic", "pearl", "bridal", "minimal", "statement"].map((t) => (
              <label key={t} className="check">
                <input type="checkbox" checked={active.tag === t} onChange={() => setParam("tag", active.tag === t ? null : t)} />
                <span className="capitalize">{t}</span>
              </label>
            ))}
          </div>
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <span className="text-sm text-mocha/55">{products.length} piece{products.length === 1 ? "" : "s"}</span>
          <label className="flex items-center gap-2">
            <span className="text-sm text-mocha/55">Sort</span>
            <select
              className="select !w-auto !py-2 text-sm"
              value={active.sort}
              onChange={(e) => setParam("sort", e.target.value || null)}
              aria-label="Sort products"
            >
              <option value="">Featured</option>
              <option value="newest">Newest</option>
              <option value="bestseller">Best Sellers</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>

        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {chips.map(([key, label]) => (
              <span key={key} className="inline-flex items-center gap-2 bg-white border border-mocha/10 text-[0.7rem] px-3 py-1.5">
                {label}
                <button aria-label={`Remove filter ${label}`} className="text-mocha/55 hover:text-mocha" onClick={() => setParam(key === "price" ? "pmin" : key, null)}>
                  <Icons.x size={13} />
                </button>
              </span>
            ))}
          </div>
        )}

        {products.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-8">
            {products.map((p, i) => <ProductCard key={p.sku} product={p} delay={i % 4} />)}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="font-serif text-3xl mb-2">Nothing matches</div>
            <p className="text-mocha/60">Try removing a filter or two.</p>
            <button className="btn mt-6" onClick={() => router.push("/shop")}>View Everything</button>
          </div>
        )}
      </div>
    </div>
  );
}
