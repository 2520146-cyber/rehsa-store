"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Icons } from "@/components/icons";
import type { SerializedProduct } from "@/lib/cms";

export default function ProductsTable({
  products, categories,
}: {
  products: SerializedProduct[];
  categories: { key: string; name: string }[];
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [list, setList] = useState(products);
  const [msg, setMsg] = useState("");

  const filtered = list.filter(
    (p) => (!q || (p.name + " " + p.sku).toLowerCase().includes(q.toLowerCase())) && (!cat || p.categoryId === findCatId(cat))
  );
  function findCatId(key: string) {
    // categories keyed by name on serialized products; match via categoryName
    const c = categories.find((x) => x.key === key);
    return c?.name ?? key;
  }

  const act = async (action: string, sku: string) => {
    if (action === "delete") {
      if (!confirm(`Delete ${sku} permanently? This cannot be undone.`)) return;
    }
    const res = await fetch("/api/admin/products", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, sku }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) {
      if (action === "delete") setList(list.filter((p) => p.sku !== sku));
      if (action === "duplicate") setList([...list, res.product]);
      if (action === "toggle-publish") setList(list.map((p) => (p.sku === sku ? { ...p, published: !p.published } : p)));
      setMsg("");
    } else setMsg(res?.error ?? "Action failed.");
  };

  return (
    <>
      <input className="adm-input !w-56" placeholder="Search name or SKU…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
      <select className="adm-select !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category">
        <option value="">All categories</option>
        {categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
      </select>
      <span className="text-[0.78rem] text-blush/45 ml-auto">{filtered.length} products</span>

      <div className="adm-card w-full mt-1 overflow-x-auto">
        <table className="adm-tbl">
          <thead>
            <tr><th></th><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Flags</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.sku}>
                <td><div className="w-11 h-14 bg-[#2A1C19] overflow-hidden">{p.images[0] && <Image src={p.images[0]} alt="" width={44} height={56} className="w-full h-full object-cover" />}</div></td>
                <td className="text-blush font-medium">{p.name}</td>
                <td className="font-mono text-[0.78rem]">{p.sku}</td>
                <td>{p.categoryName ?? "—"}</td>
                <td>
                  {p.salePrice ? <><b className="text-blush">Rs {p.salePrice.toLocaleString("en-PK")}</b> <s className="text-blush/40 text-[0.78rem]">Rs {p.price.toLocaleString("en-PK")}</s></> : <>Rs {p.price.toLocaleString("en-PK")}</>}
                </td>
                <td className={p.stock === 0 ? "text-[#DE9C93]" : p.stock <= 5 ? "text-gold-2" : ""}>{p.stock}</td>
                <td className="whitespace-nowrap">
                  {p.isNew && <span className="pill pill-neutral">N</span>}{" "}
                  {p.bestseller && <span className="pill pill-neutral">B</span>}{" "}
                  {p.featured && <span className="pill pill-neutral">F</span>}
                </td>
                <td><button onClick={() => act("toggle-publish", p.sku)} title="Toggle publish" className={`pill ${p.published ? "pill-delivered" : "pill-cancelled"} cursor-pointer`}>{p.published ? "live" : "draft"}</button></td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/products/${encodeURIComponent(p.sku)}`} className="adm-btn adm-btn-ghost adm-btn-sm" title="Edit"><Icons.edit /></Link>{" "}
                  <button onClick={() => act("duplicate", p.sku)} className="adm-btn adm-btn-ghost adm-btn-sm" title="Duplicate"><Icons.copy /></button>{" "}
                  <button onClick={() => act("delete", p.sku)} className="adm-btn adm-btn-danger adm-btn-sm" title="Delete"><Icons.trash /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {msg && <p className="text-[#DE9C93] text-[0.8rem] mt-3">{msg}</p>}
      <p className="text-[0.72rem] text-blush/45 mt-3">N = New arrival · B = Best seller · F = Featured · click a status pill to publish/unpublish</p>
    </>
  );
}
