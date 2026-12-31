"use client";
/* Content manager: section list (drag-reorder, visibility, per-section editors),
   FAQ, policies, collections & banners, testimonials. */
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";

type Section = { key: string; label: string; order: number; visible: boolean; data: string };
type MediaItem = { id: string; url: string; alt: string; group: string };

const TEXT_FIELDS: Record<string, [string, string][]> = {
  hero: [["eyebrow", "Eyebrow text"], ["titleLine1", "Headline line 1"], ["titleLine2", "Headline line 2"], ["sub", "Sub-headline"], ["ctaText", "Button text"], ["ctaLink", "Button link"], ["cta2Text", "Second button text"], ["cta2Link", "Second button link"], ["video", "Video URL (overrides image)"]],
  marquee: [["items", "Items separated by ·"]],
  collections: [["eyebrow", "Eyebrow"], ["title", "Title"]],
  bestsellers: [["eyebrow", "Eyebrow"], ["title", "Title"], ["limit", "How many products"], ["link", "View-all link"]],
  editorial: [["eyebrow", "Eyebrow"], ["title", "Title"], ["body", "Body copy"], ["linkText", "Link text"], ["link", "Link"]],
  newarrivals: [["eyebrow", "Eyebrow"], ["title", "Title"], ["limit", "How many products"]],
  floatshow: [["eyebrow", "Eyebrow"], ["title", "Title"], ["body", "Tagline"], ["linkText", "Link text"], ["link", "Link"]],
  story: [["eyebrow", "Eyebrow"], ["title", "Title"], ["body", "Paragraph 1"], ["body2", "Paragraph 2"], ["sig", "Signature line"]],
  promo: [["eyebrow", "Eyebrow"], ["title", "Title"], ["body", "Body"], ["ctaText", "Button text"], ["ctaLink", "Button link"]],
  testimonials: [["eyebrow", "Eyebrow"], ["title", "Title"]],
  insta: [["eyebrow", "Handle/eyebrow"], ["title", "Title"]],
  newsletter: [["eyebrow", "Eyebrow"], ["title", "Title"], ["body", "Body"]],
};

const IMAGE_SLOTS: Record<string, [string, string][]> = {
  hero: [["image", "Campaign image (hero)"]],
  editorial: [["image", "Editorial image"]],
  floatshow: [["img1", "Image 1 (large left)"], ["img2", "Image 2 (top right)"], ["img3", "Image 3 (bottom right)"]],
  story: [["img1", "Atelier image (large)"], ["img2", "Detail image (small)"]],
  promo: [["image", "Background image"]],
  insta: [["images", "Feed images (multi-select)"]],
};

export default function ContentManager({
  sub, sections, collections, media, faqs, testimonials, policyPages,
}: {
  sub: string;
  sections: Section[];
  collections: { key: string; name: string; desc: string; image: string | null; featured: boolean; count: number }[];
  media: MediaItem[];
  faqs: { id: string; q: string; a: string }[];
  testimonials: { id: string; text: string; who: string; stars: number }[];
  policyPages: string;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [order, setOrder] = useState(sections.map((s) => s.key));
  const [dragging, setDragging] = useState<string | null>(null);
  const [pickerSlot, setPickerSlot] = useState<{ sectionKey: string; slot: string; multi: boolean } | null>(null);

  const call = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/content", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg("Saved — refresh the storefront to see it live."); router.refresh(); return true; }
    setMsg(res?.error ?? "Save failed."); return false;
  };

  const sectionByKey = (key: string) => sections.find((s) => s.key === key);

  return (
    <>
      {/* sub-navigation */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {([["home", "Home sections"], ["about", "About page"], ["faq", "FAQ entries"], ["policies", "Policy pages"], ["collections", "Collections & banners"], ["testimonials", "Testimonials"]] as const).map(([k, label]) => (
          <Link key={k} href={`/admin/content?page=${k}`} className={`adm-btn adm-btn-sm ${sub === k ? "" : "adm-btn-ghost"}`}>{label}</Link>
        ))}
      </div>
      {msg && <p className="text-gold-2 text-[0.82rem] mb-4">{msg}</p>}

      {/* ---------------- HOME SECTIONS ---------------- */}
      {sub === "home" && (
        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]">
            <span className="font-serif text-lg text-blush">Homepage sections — drag to reorder, toggle to show/hide</span>
          </div>
          <div className="p-5">
            {order.map((key) => {
              const s = sectionByKey(key);
              if (!s) return null;
              return (
                <div
                  key={key}
                  draggable
                  onDragStart={() => setDragging(key)}
                  onDragEnd={() => { setDragging(null); call({ action: "section-reorder", order }); }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!dragging || dragging === key) return;
                    const next = order.filter((k) => k !== dragging);
                    next.splice(order.indexOf(key), 0, dragging);
                    setOrder(next);
                  }}
                  className={`flex items-center gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-1.5 cursor-grab ${dragging === key ? "opacity-40" : ""}`}
                >
                  <span className="text-blush/40 cursor-grab select-none">⠿</span>
                  <span className="flex-1 text-[0.9rem] text-blush">
                    {s.label}
                    <span className="block text-[0.68rem] text-blush/55">key: {s.key}</span>
                  </span>
                  <label className="adm-switch" title={s.visible ? "Visible" : "Hidden"}>
                    <input type="checkbox" defaultChecked={s.visible} onChange={(e) => call({ action: "section", key, data: s.data, visible: e.target.checked })} />
                    <span className="track" />
                  </label>
                  <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(editing === key ? null : key)}>
                    <Icons.edit size={13} /> Edit
                  </button>
                </div>
              );
            })}
          </div>

          {/* per-section editor */}
          {editing && (
            <div className="border-t border-blush/[0.08] p-5 bg-[#33221E]">
              <div className="font-serif text-lg text-blush mb-4">Edit — {sectionByKey(editing)?.label}</div>
              <SectionEditor
                section={sectionByKey(editing)!}
                media={media}
                onSave={async (data) => {
                  const ok = await call({ action: "section", key: editing, data: JSON.stringify(data) });
                  if (ok) setEditing(null);
                }}
                openPicker={(slot, multi) => setPickerSlot({ sectionKey: editing, slot, multi })}
              />
            </div>
          )}
        </div>
      )}

      {/* ---------------- ABOUT ---------------- */}
      {sub === "about" && (
        <div className="adm-card max-w-[720px]">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">About page hero image</span></div>
          <div className="p-5">
            <AboutEditor policyPages={JSON.parse(policyPages)} onSave={async (data) => { await call({ action: "page", key: "about", data: JSON.stringify(data) }); }} media={media} />
          </div>
        </div>
      )}

      {/* ---------------- FAQ ---------------- */}
      {sub === "faq" && <FaqEditor faqs={faqs} call={call} />}

      {/* ---------------- POLICIES ---------------- */}
      {sub === "policies" && <PoliciesEditor policyPages={JSON.parse(policyPages)} call={call} />}

      {/* ---------------- COLLECTIONS ---------------- */}
      {sub === "collections" && <CollectionsEditor collections={collections} media={media} call={call} />}

      {/* ---------------- TESTIMONIALS ---------------- */}
      {sub === "testimonials" && <TestimonialsEditor testimonials={testimonials} call={call} />}

      {/* media picker overlay */}
      {pickerSlot && (
        <MediaPicker
          media={media}
          multi={pickerSlot.multi}
          onClose={() => setPickerSlot(null)}
          onPick={(urls) => {
            const s = sectionByKey(pickerSlot.sectionKey);
            if (!s) return;
            const data = JSON.parse(s.data);
            if (pickerSlot.multi) data[pickerSlot.slot] = urls;
            else data[pickerSlot.slot] = urls[0];
            call({ action: "section", key: pickerSlot.sectionKey, data: JSON.stringify(data) });
            setPickerSlot(null);
          }}
        />
      )}
    </>
  );
}

/* =================== section editor =================== */
function SectionEditor({ section, media, onSave, openPicker }: {
  section: Section;
  media: MediaItem[];
  onSave: (data: Record<string, unknown>) => Promise<void>;
  openPicker: (slot: string, multi: boolean) => void;
}) {
  const [data, setData] = useState<Record<string, unknown>>(JSON.parse(section.data));
  const fields = TEXT_FIELDS[section.key] ?? [];
  const imgSlots = IMAGE_SLOTS[section.key] ?? [];

  const set = (k: string, v: unknown) => setData((d) => ({ ...d, [k]: v }));

  return (
    <div className="grid md:grid-cols-2 gap-x-6">
      <div>
        {fields.map(([k, label]) => {
          const isArea = ["body", "body2", "sub", "items"].includes(k);
          return (
            <div className="adm-field" key={k}>
              <label htmlFor={`se-${k}`}>{label}</label>
              {isArea ? (
                <textarea id={`se-${k}`} className="adm-textarea" defaultValue={String(data[k] ?? "")} onBlur={(e) => set(k, e.target.value)} />
              ) : (
                <input id={`se-${k}`} className="adm-input" defaultValue={String(data[k] ?? "")} onBlur={(e) => set(k, e.target.value)} />
              )}
            </div>
          );
        })}
        {section.key === "hero" && (
          <div className="adm-field">
            <label htmlFor="se-meta">Hero stat blocks (b|s per line)</label>
            <textarea
              id="se-meta"
              className="adm-textarea"
              defaultValue={((data.meta as { b: string; s: string }[]) ?? []).map((m) => `${m.b}|${m.s}`).join("\n")}
              onBlur={(e) => set("meta", e.target.value.split("\n").map((l) => {
                const [b, s] = l.split("|").map((x) => x.trim());
                return b ? { b, s: s ?? "" } : null;
              }).filter(Boolean))}
            />
          </div>
        )}
        {section.key === "editorial" && (
          <div className="adm-field">
            <label htmlFor="se-points">Bullet points (one per line)</label>
            <textarea
              id="se-points"
              className="adm-textarea"
              defaultValue={((data.points as string[]) ?? []).join("\n")}
              onBlur={(e) => set("points", e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))}
            />
          </div>
        )}
      </div>
      <div>
        {imgSlots.map(([k, label]) => {
          const current = k === "images" ? ((data[k] as string[]) ?? []) : String(data[k] ?? "");
          return (
            <div className="adm-field" key={k}>
              <label>{label}</label>
              <div className="flex items-center gap-3">
                {k === "images" ? (
                  <div className="flex gap-1.5 flex-wrap">
                    {(current as string[]).slice(0, 6).map((u, i) => (
                      <div key={i} className="w-12 h-12 bg-[#2A1C19] overflow-hidden border border-blush/10">
                        {u && <Image src={u} alt="" width={48} height={48} className="w-full h-full object-cover" />}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="w-14 h-14 bg-[#2A1C19] overflow-hidden border border-blush/10 shrink-0">
                    {typeof current === "string" && current && <Image src={current} alt="" width={56} height={56} className="w-full h-full object-cover" />}
                  </div>
                )}
                <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => openPicker(k, k === "images")}>
                  <Icons.image size={13} /> Change
                </button>
              </div>
            </div>
          );
        })}
        {["collections", "testimonials"].includes(section.key) && (
          <p className="text-[0.82rem] text-blush/50 mt-4">
            {section.key === "collections" ? "Collection cards and banners are managed under “Collections & banners”." : "Testimonial entries are managed under “Testimonials”."}
          </p>
        )}
        <button className="adm-btn mt-2" onClick={() => onSave(data)}>Save Section</button>
      </div>
    </div>
  );
}

/* =================== about =================== */
function AboutEditor({ policyPages, onSave, media }: {
  policyPages: Record<string, Record<string, unknown>>;
  onSave: (data: Record<string, unknown>) => void | Promise<void> | Promise<boolean>;
  media: MediaItem[];
}) {
  const [data, setData] = useState(policyPages.about ?? {});
  const [pickOpen, setPickOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-4 mb-5">
        <div className="w-16 h-16 bg-[#2A1C19] overflow-hidden border border-blush/10">
          {String(data.heroImage ?? "") && <Image src={String(data.heroImage)} alt="" width={64} height={64} className="w-full h-full object-cover" />}
        </div>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setPickOpen(true)}><Icons.image size={13} /> Change hero image</button>
      </div>
      {([["stat1", "Stat 1 (value|label)"], ["stat2", "Stat 2 (value|label)"], ["stat3", "Stat 3 (value|label)"], ["stat4", "Stat 4 (value|label)"]] as const).map(([k, label]) => (
        <div className="adm-field" key={k}>
          <label htmlFor={`ab-${k}`}>{label}</label>
          <input
            id={`ab-${k}`} className="adm-input"
            defaultValue={Array.isArray(data[k]) ? (data[k] as string[]).join("|") : String(data[k] ?? "")}
            onBlur={(e) => setData((d) => ({ ...d, [k]: e.target.value.split("|").map((x) => x.trim()) }))}
          />
        </div>
      ))}
      <button className="adm-btn" onClick={() => onSave(data)}>Save About Page</button>
      {pickOpen && (
        <MediaPicker media={media} multi={false} onClose={() => setPickOpen(false)} onPick={(urls) => { setData((d) => ({ ...d, heroImage: urls[0] })); setPickOpen(false); }} />
      )}
    </>
  );
}

/* =================== faq =================== */
function FaqEditor({ faqs, call }: { faqs: { id: string; q: string; a: string }[]; call: (body: Record<string, unknown>) => Promise<boolean> }) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="adm-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
        <span className="font-serif text-lg text-blush">FAQ Entries</span>
        <button className="adm-btn adm-btn-sm" onClick={() => setEditing("new")}>+ Add question</button>
      </div>
      <div className="p-5">
        {editing === "new" && (
          <FaqForm
            onCancel={() => setEditing(null)}
            onSave={async (q, a) => { if (await call({ action: "faq-add", q, a })) { setEditing(null); return true; } return false; }}
          />
        )}
        {faqs.map((f, i) => (
          <div key={f.id} className="flex items-start gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-1.5">
            <span className="text-blush/40">{i + 1}</span>
            <span className="flex-1">
              <b className="text-blush block">{f.q}</b>
              <span className="text-[0.72rem] text-blush/45">{f.a.slice(0, 80)}…</span>
              {editing === f.id && (
                <FaqForm initial={f} onCancel={() => setEditing(null)} onSave={async (q, a) => { if (await call({ action: "faq-update", id: f.id, q, a })) { setEditing(null); return true; } return false; }} />
              )}
            </span>
            {editing !== f.id && (
              <>
                <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(f.id)}><Icons.edit size={13} /></button>
                <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => confirm("Delete this FAQ entry?") && call({ action: "faq-delete", id: f.id })}><Icons.trash size={13} /></button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqForm({ initial, onSave, onCancel }: { initial?: { q: string; a: string }; onSave: (q: string, a: string) => Promise<unknown>; onCancel: () => void }) {
  const [q, setQ] = useState(initial?.q ?? "");
  const [a, setA] = useState(initial?.a ?? "");
  return (
    <div className="mt-3 grid gap-3">
      <input className="adm-input" placeholder="Question" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Question" />
      <textarea className="adm-textarea" placeholder="Answer" value={a} onChange={(e) => setA(e.target.value)} aria-label="Answer" />
      <div className="flex gap-2">
        <button className="adm-btn adm-btn-sm" disabled={q.length < 4 || a.length < 4} onClick={() => onSave(q, a)}>Save</button>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/* =================== policies =================== */
function PoliciesEditor({ policyPages, call }: { policyPages: Record<string, Record<string, unknown>>; call: (body: Record<string, unknown>) => Promise<boolean> }) {
  const keys = ["shipping", "returns", "privacy", "terms"] as const;
  const [bodies, setBodies] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const k of keys) out[k] = String(policyPages[k]?.body ?? "");
    return out;
  });
  return (
    <div className="adm-card">
      <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Policy Pages</span></div>
      <div className="p-5">
        {keys.map((k) => (
          <div className="adm-field" key={k}>
            <label htmlFor={`pol-${k}`}>{String(policyPages[k]?.title ?? k)}</label>
            <textarea id={`pol-${k}`} className="adm-textarea !min-h-44" value={bodies[k]} onChange={(e) => setBodies((b) => ({ ...b, [k]: e.target.value }))} />
          </div>
        ))}
        <button
          className="adm-btn"
          onClick={async () => {
            for (const k of keys) {
              const data = { ...policyPages[k], body: bodies[k] };
              await call({ action: "page", key: k, data: JSON.stringify(data) });
            }
          }}
        >
          Save all policies
        </button>
      </div>
    </div>
  );
}

/* =================== collections =================== */
function CollectionsEditor({ collections, media, call }: {
  collections: { key: string; name: string; desc: string; image: string | null; featured: boolean }[];
  media: MediaItem[];
  call: (body: Record<string, unknown>) => Promise<unknown>;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [pickOpen, setPickOpen] = useState<string | null>(null);

  return (
    <div className="adm-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
        <span className="font-serif text-lg text-blush">Collections &amp; Banners</span>
        <button className="adm-btn adm-btn-sm" onClick={() => setEditing("new")}>+ Add collection</button>
      </div>
      <div className="p-5">
        {editing && (
          <CollectionForm
            initial={editing === "new" ? null : collections.find((c) => c.key === editing) ?? null}
            onPick={() => setPickOpen(editing)}
            onCancel={() => setEditing(null)}
            onSave={async (payload) => { if (await call({ action: "collection-save", ...payload })) { setEditing(null); return true; } return false; }}
          />
        )}
        {collections.map((c) => (
          <div key={c.key} className="flex items-center gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-1.5">
            <div className="w-11 h-14 bg-[#2A1C19] overflow-hidden border border-blush/10 shrink-0">
              {c.image && <Image src={c.image} alt="" width={44} height={56} className="w-full h-full object-cover" />}
            </div>
            <span className="flex-1">
              <b className="text-blush block">{c.name}</b>
              <span className="text-[0.72rem] text-blush/45">{c.desc}</span>
            </span>
            <span className={`pill ${c.featured ? "pill-delivered" : "pill-neutral"}`}>{c.featured ? "featured" : "standard"}</span>
            <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(c.key)}><Icons.edit size={13} /></button>
            <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => confirm(`Delete collection “${c.name}”?`) && call({ action: "collection-delete", key: c.key })}><Icons.trash size={13} /></button>
          </div>
        ))}
      </div>
      {pickOpen && (
        <MediaPicker
          media={media} multi={false}
          onClose={() => setPickOpen(null)}
          onPick={(urls) => {
            const input = document.getElementById("colf-image") as HTMLInputElement | null;
            if (input) input.value = urls[0];
            setPickOpen(null);
          }}
        />
      )}
    </div>
  );
}

function CollectionForm({ initial, onPick, onCancel, onSave }: {
  initial: { key: string; name: string; desc: string; image: string | null; featured: boolean } | null;
  onPick: () => void;
  onCancel: () => void;
  onSave: (payload: { key: string; name: string; desc: string; image: string | null; featured: boolean }) => Promise<unknown>;
}) {
  const [form, setForm] = useState({
    key: initial?.key ?? "", name: initial?.name ?? "", desc: initial?.desc ?? "",
    image: initial?.image ?? null, featured: initial?.featured ?? false,
  });
  return (
    <div className="bg-[#33221E] border border-blush/10 p-4 mb-4 grid md:grid-cols-2 gap-x-5">
      <div className="adm-field"><label htmlFor="colf-key">ID (slug) *</label><input id="colf-key" className="adm-input" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} readOnly={!!initial} /></div>
      <div className="adm-field"><label htmlFor="colf-name">Name *</label><input id="colf-name" className="adm-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="adm-field md:col-span-2"><label htmlFor="colf-desc">Description</label><input id="colf-desc" className="adm-input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></div>
      <div className="adm-field md:col-span-2">
        <label>Banner image</label>
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-[#2A1C19] overflow-hidden border border-blush/10">
            {form.image && <Image src={form.image} alt="" width={56} height={56} className="w-full h-full object-cover" />}
          </div>
          <input id="colf-image" type="hidden" />
          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onPick}><Icons.image size={13} /> Choose image</button>
        </div>
      </div>
      <label className="adm-check mb-4"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /><span className="text-blush">Featured on homepage</span></label>
      <div className="flex gap-2 md:col-span-2">
        <button className="adm-btn adm-btn-sm" disabled={!form.key || form.name.length < 2} onClick={() => onSave(form)}>Save</button>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/* =================== testimonials =================== */
function TestimonialsEditor({ testimonials, call }: {
  testimonials: { id: string; text: string; who: string; stars: number }[];
  call: (body: Record<string, unknown>) => Promise<unknown>;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="adm-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
        <span className="font-serif text-lg text-blush">Testimonials</span>
        <button className="adm-btn adm-btn-sm" onClick={() => setEditing("new")}>+ Add testimonial</button>
      </div>
      <div className="p-5">
        {editing && (
          <TestimonialForm
            initial={editing === "new" ? null : testimonials.find((t) => t.id === editing) ?? null}
            onCancel={() => setEditing(null)}
            onSave={async (payload) => {
              const ok = await call(editing === "new" ? { action: "testimonial-add", ...payload } : { action: "testimonial-update", id: editing, ...payload });
              if (ok) setEditing(null);
            }}
          />
        )}
        {testimonials.map((t) => (
          <div key={t.id} className="flex items-start gap-4 bg-[#2A1C19] border border-blush/10 px-4 py-3.5 mb-1.5">
            <span className="text-gold-2 tracking-[0.3em] text-[0.8rem]">{"★".repeat(t.stars)}</span>
            <span className="flex-1 text-blush">
              “{t.text.slice(0, 90)}…”
              <span className="block text-[0.68rem] text-blush/45">{t.who}</span>
            </span>
            <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setEditing(t.id)}><Icons.edit size={13} /></button>
            <button className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => confirm("Delete this testimonial?") && call({ action: "testimonial-delete", id: t.id })}><Icons.trash size={13} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialForm({ initial, onSave, onCancel }: {
  initial: { text: string; who: string; stars: number } | null;
  onSave: (payload: { text: string; who: string; stars: number }) => Promise<unknown>;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial?.text ?? "");
  const [who, setWho] = useState(initial?.who ?? "");
  const [stars, setStars] = useState(initial?.stars ?? 5);
  return (
    <div className="bg-[#33221E] border border-blush/10 p-4 mb-4">
      <div className="adm-field"><label htmlFor="tf-text">Text</label><textarea id="tf-text" className="adm-textarea" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="grid md:grid-cols-2 gap-x-5">
        <div className="adm-field"><label htmlFor="tf-who">Who</label><input id="tf-who" className="adm-input" value={who} onChange={(e) => setWho(e.target.value)} placeholder="Mahnoor S. — Lahore" /></div>
        <div className="adm-field"><label htmlFor="tf-stars">Stars (1–5)</label><input id="tf-stars" type="number" min={1} max={5} className="adm-input" value={stars} onChange={(e) => setStars(Math.max(1, Math.min(5, Number(e.target.value) || 5)))} /></div>
      </div>
      <div className="flex gap-2">
        <button className="adm-btn adm-btn-sm" disabled={text.length < 10 || who.length < 3} onClick={() => onSave({ text, who, stars })}>Save</button>
        <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/* =================== media picker =================== */
export function MediaPicker({ media, multi, onPick, onClose }: {
  media: MediaItem[];
  multi: boolean;
  onPick: (urls: string[]) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const filtered = media.filter((m) => !q || (m.alt + " " + m.group).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="adm-modal" role="dialog" aria-label="Media picker">
      <div className="veil" onClick={onClose} />
      <div className="abox">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blush/10 sticky top-0 bg-[#3A2823] z-10">
          <span className="font-serif text-lg text-blush">Media Library</span>
          <button className="text-blush/70 hover:text-blush" onClick={onClose} aria-label="Close"><Icons.x size={20} /></button>
        </div>
        <div className="p-5">
          <input className="adm-input !w-64 mb-4" placeholder="Filter by alt text or group…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter media" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2.5 max-h-[55vh] overflow-y-auto">
            {filtered.map((m) => {
              const selected = sel.includes(m.url);
              return (
                <button
                  key={m.id}
                  className={`relative aspect-square bg-[#2A1C19] border overflow-hidden ${selected ? "border-gold-3 shadow-[0_0_0_2px_#A98A57]" : "border-blush/10 hover:border-blush/30"}`}
                  onClick={() => {
                    if (multi) setSel(selected ? sel.filter((u) => u !== m.url) : [...sel, m.url]);
                    else setSel([m.url]);
                  }}
                  title={m.alt}
                >
                  <Image src={m.url} alt={m.alt} width={120} height={120} className="w-full h-full object-cover" />
                  {selected && <span className="pill pill-verified absolute top-1 left-1">✓</span>}
                  <span className="absolute inset-x-0 bottom-0 bg-[#2A1C19]/85 text-[0.56rem] px-1.5 py-1 text-blush/80 truncate">{m.alt || m.group}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex items-center gap-4">
            <button className="adm-btn" disabled={!sel.length} onClick={() => onPick(sel)}>
              <Icons.check size={14} /> Use {sel.length} image{sel.length === 1 ? "" : "s"}
            </button>
            <span className="text-[0.8rem] text-blush/50">{multi ? "Click images to select multiple" : "Click an image to select"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
