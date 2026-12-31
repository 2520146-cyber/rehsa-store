"use client";
/* Product create/edit form with media-library image picker */
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";
import type { SerializedProduct } from "@/lib/cms";

type MediaItem = { id: string; url: string; alt: string; group: string };

export default function ProductForm({
  product, categories, collections, media,
}: {
  product: SerializedProduct | null;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  media: MediaItem[];
}) {
  const router = useRouter();
  const isNew = !product;
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (fd: FormData) => {
    if (busy) return;
    setMsg("");
    const payload = {
      action: isNew ? "create" : "update",
      sku: String(fd.get("sku") ?? "").trim().toUpperCase(),
      name: String(fd.get("name") ?? "").trim(),
      short: String(fd.get("short") ?? "").trim(),
      description: String(fd.get("description") ?? "").trim(),
      price: Math.round(Number(fd.get("price")) || 0),
      salePrice: fd.get("salePrice") ? Math.round(Number(fd.get("salePrice"))) : null,
      stock: Math.max(0, Math.round(Number(fd.get("stock")) || 0)),
      categoryId: String(fd.get("categoryId") ?? "") || null,
      collectionId: String(fd.get("collectionId") ?? "") || null,
      videoUrl: String(fd.get("videoUrl") ?? "").trim() || null,
      sizes: String(fd.get("sizes") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
      colors: String(fd.get("colors") ?? "").split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
        const [name, hex] = s.split(":").map((x) => x.trim());
        return { name: name || s, hex: hex || "#C5A46D" };
      }),
      materials: String(fd.get("materials") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
      tags: String(fd.get("tags") ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
      featured: fd.get("featured") === "on",
      bestseller: fd.get("bestseller") === "on",
      isNew: fd.get("isNew") === "on",
      published: fd.get("published") === "on",
      seoTitle: String(fd.get("seoTitle") ?? "").trim() || null,
      seoDesc: String(fd.get("seoDesc") ?? "").trim() || null,
      images,
    };
    // client-side sanity (server re-validates everything)
    const errs: string[] = [];
    if (!/^[A-Z0-9-]{3,20}$/.test(payload.sku)) errs.push("SKU must be 3–20 letters/digits/hyphens.");
    if (payload.name.length < 2) errs.push("Name is required.");
    if (!payload.price || payload.price < 1) errs.push("Price must be at least 1.");
    if (payload.salePrice && payload.salePrice >= payload.price) errs.push("Sale price must be lower than the regular price.");
    if (!images.length) errs.push("Add at least one product image.");
    if (errs.length) { setMsg(errs.join("  ·  ")); return; }

    setBusy(true);
    const res = await fetch("/api/admin/products", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      router.push("/admin/products");
      router.refresh();
    } else setMsg(res?.errors?.join("  ·  ") ?? res?.error ?? "Save failed.");
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(new FormData(e.currentTarget)); }}
      className="grid xl:grid-cols-[1.3fr_.7fr] gap-4 items-start"
    >
      <div>
        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Basics</span></div>
          <div className="p-5 grid md:grid-cols-2 gap-x-5">
            <div className="adm-field"><label htmlFor="pf-name">Product Name *</label><input id="pf-name" name="name" required className="adm-input" defaultValue={product?.name ?? ""} /></div>
            <div className="adm-field"><label htmlFor="pf-sku">SKU * {isNew ? "" : "(locked)"}</label><input id="pf-sku" name="sku" required pattern="[A-Za-z0-9\-]+" className="adm-input" defaultValue={product?.sku ?? ""} readOnly={!isNew} /></div>
            <div className="adm-field">
              <label htmlFor="pf-cat">Category</label>
              <select id="pf-cat" name="categoryId" className="adm-select" defaultValue={product?.categoryId ?? ""}>
                <option value="">—</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="adm-field">
              <label htmlFor="pf-col">Collection</label>
              <select id="pf-col" name="collectionId" className="adm-select" defaultValue={product?.collectionId ?? ""}>
                <option value="">—</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="adm-field md:col-span-2"><label htmlFor="pf-short">Short Description (cards / quick view)</label><input id="pf-short" name="short" className="adm-input" defaultValue={product?.short ?? ""} /></div>
            <div className="adm-field md:col-span-2"><label htmlFor="pf-desc">Full Description</label><textarea id="pf-desc" name="description" className="adm-textarea !min-h-32" defaultValue={product?.description ?? ""} /></div>
          </div>
        </div>

        <div className="adm-card mb-4">
          <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
            <span className="font-serif text-lg text-blush">Images &amp; Video</span>
            <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setPickerOpen(true)}><Icons.image size={14} /> Add from Library</button>
          </div>
          <div className="p-5">
            {images.length ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2.5">
                {images.map((u, i) => (
                  <div key={i} className="relative aspect-square bg-[#2A1C19] border border-blush/10 overflow-hidden">
                    <Image src={u} alt="" width={120} height={120} className="w-full h-full object-cover" />
                    {i === 0 && <span className="pill pill-neutral absolute top-1 left-1">COVER</span>}
                    {i > 0 && (
                      <button type="button" className="absolute top-1 right-1 w-6 h-6 bg-[#2A1C19]/85 text-blush grid place-items-center" title="Move left" onClick={() => setImages(images.map((x, j) => (j === i - 1 ? images[i] : j === i ? images[i - 1] : x)))}>
                        <Icons.arrow size={12} />
                      </button>
                    )}
                    <button type="button" className="absolute top-8 right-1 w-6 h-6 bg-[#2A1C19]/85 text-blush grid place-items-center" title="Remove" onClick={() => setImages(images.filter((_, j) => j !== i))}>
                      <Icons.x size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[0.84rem] text-blush/45">No images yet — add from the media library.</p>
            )}
            <div className="adm-field mt-4">
              <label htmlFor="pf-video">Product video URL (MP4, optional)</label>
              <input id="pf-video" name="videoUrl" className="adm-input" placeholder="https://…/video.mp4" defaultValue={product?.videoUrl ?? ""} />
            </div>
          </div>
        </div>

        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Variants</span></div>
          <div className="p-5 grid md:grid-cols-2 gap-x-5">
            <div className="adm-field"><label htmlFor="pf-sizes">Available Sizes (comma separated)</label><input id="pf-sizes" name="sizes" className="adm-input" defaultValue={product?.sizes.join(", ") ?? ""} placeholder="6, 7, 8" /></div>
            <div className="adm-field"><label htmlFor="pf-colors">Colours / Finishes (name:hex, comma separated)</label><input id="pf-colors" name="colors" className="adm-input" defaultValue={product?.colors.map((c) => `${c.name}:${c.hex}`).join(", ") ?? ""} placeholder="Champagne Gold:#C5A46D" /></div>
            <div className="adm-field md:col-span-2"><label htmlFor="pf-materials">Materials (comma separated)</label><input id="pf-materials" name="materials" className="adm-input" defaultValue={product?.materials.join(", ") ?? ""} /></div>
            <div className="adm-field md:col-span-2"><label htmlFor="pf-tags">Tags (comma separated)</label><input id="pf-tags" name="tags" className="adm-input" defaultValue={product?.tags.join(", ") ?? ""} placeholder="futuristic, pearl, bridal" /></div>
          </div>
        </div>

        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">SEO</span></div>
          <div className="p-5">
            <div className="adm-field"><label htmlFor="pf-seot">SEO Title</label><input id="pf-seot" name="seoTitle" maxLength={70} className="adm-input" defaultValue={product?.seoTitle ?? ""} /></div>
            <div className="adm-field"><label htmlFor="pf-seod">SEO Description</label><textarea id="pf-seod" name="seoDesc" maxLength={160} className="adm-textarea" defaultValue={product?.seoDesc ?? ""} /></div>
          </div>
        </div>
      </div>

      <div>
        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Pricing &amp; Stock</span></div>
          <div className="p-5">
            <div className="adm-field"><label htmlFor="pf-price">Regular Price (Rs) *</label><input id="pf-price" name="price" type="number" min="1" required className="adm-input" defaultValue={product?.price ?? ""} /></div>
            <div className="adm-field"><label htmlFor="pf-sale">Sale Price (empty = no sale)</label><input id="pf-sale" name="salePrice" type="number" min="0" className="adm-input" defaultValue={product?.salePrice ?? ""} /></div>
            <div className="adm-field"><label htmlFor="pf-stock">Stock Quantity *</label><input id="pf-stock" name="stock" type="number" min="0" required className="adm-input" defaultValue={product?.stock ?? 0} /></div>
            {product && <div className="adm-kv"><span className="k">Permalink</span><span className="v font-mono text-[0.76rem]">/product/{product.slug}</span></div>}
            {product && <div className="adm-kv"><span className="k">Sold</span><span className="v">{product.sold}</span></div>}
          </div>
        </div>

        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Visibility &amp; Flags</span></div>
          <div className="p-5 grid gap-3">
            <label className="adm-check"><input type="checkbox" name="published" defaultChecked={product ? product.published : true} /><span><b className="text-blush">Published</b> — visible on the storefront</span></label>
            <label className="adm-check"><input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} /><span><b className="text-blush">Featured</b> — highlighted placements</span></label>
            <label className="adm-check"><input type="checkbox" name="bestseller" defaultChecked={product?.bestseller ?? false} /><span><b className="text-blush">Best Seller</b> — appears in Best Sellers</span></label>
            <label className="adm-check"><input type="checkbox" name="isNew" defaultChecked={product?.isNew ?? true} /><span><b className="text-blush">New Arrival</b> — appears in New Arrivals</span></label>
          </div>
        </div>

        <div className="adm-card p-5">
          <button className="adm-btn w-full justify-center" disabled={busy}>{busy ? "Saving…" : isNew ? "Create Product" : "Save Changes"}</button>
          <Link href="/admin/products" className="adm-btn adm-btn-ghost w-full justify-center mt-2.5">Back to Products</Link>
          {product && <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost w-full justify-center mt-2.5"><Icons.eye size={14} /> View on storefront</a>}
          {msg && <p className="text-[#DE9C93] text-[0.8rem] mt-3">{msg}</p>}
        </div>
      </div>

      {pickerOpen && (
        <div className="adm-modal" role="dialog" aria-label="Media picker">
          <div className="veil" onClick={() => setPickerOpen(false)} />
          <div className="abox">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blush/10 sticky top-0 bg-[#3A2823] z-10">
              <span className="font-serif text-lg text-blush">Media Library</span>
              <button type="button" className="text-blush/70 hover:text-blush" onClick={() => setPickerOpen(false)} aria-label="Close"><Icons.x size={20} /></button>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2.5">
                {media.map((m) => {
                  const selected = images.includes(m.url);
                  return (
                    <button
                      type="button"
                      key={m.id}
                      className={`relative aspect-square bg-[#2A1C19] border overflow-hidden ${selected ? "border-gold-3 shadow-[0_0_0_2px_#A98A57]" : "border-blush/10 hover:border-blush/30"}`}
                      onClick={() => setImages(selected ? images.filter((u) => u !== m.url) : [...images, m.url])}
                      title={m.alt}
                    >
                      <Image src={m.url} alt={m.alt} width={120} height={120} className="w-full h-full object-cover" />
                      {selected && <span className="pill pill-verified absolute top-1 left-1">✓</span>}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex items-center gap-3">
                <button type="button" className="adm-btn" onClick={() => setPickerOpen(false)}>
                  <Icons.check size={14} /> Use {images.length} image{images.length === 1 ? "" : "s"}
                </button>
                <span className="text-[0.8rem] text-blush/50">Click images to select/deselect. First image = cover.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
