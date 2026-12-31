"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";

type MediaItem = { id: string; url: string; alt: string; group: string; local: boolean };

export default function MediaManager({ media, groups }: { media: MediaItem[]; groups: string[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = media.filter((m) => (!group || m.group === group) && (!q || (m.alt + " " + m.group + " " + m.url).toLowerCase().includes(q.toLowerCase())));

  const json = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/media", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg(""); router.refresh(); return true; }
    setMsg(res?.error ?? "Action failed."); return false;
  };

  const upload = async (file: File) => {
    setBusy(true); setMsg("");
    const body = new FormData();
    body.set("file", file);
    body.set("alt", alt || file.name.replace(/\.[^.]+$/, ""));
    const res = await fetch("/api/admin/media", { method: "POST", body }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    if (res?.ok) { setMsg("Uploaded."); setAlt(""); router.refresh(); }
    else setMsg(res?.error ?? "Upload failed.");
  };

  return (
    <>
      <div className="adm-card mb-4">
        <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Upload or add by URL</span></div>
        <div className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            <label className="adm-field !mb-0 w-56">
              <label htmlFor="md-alt" className="sr-only">Alt text</label>
              <input id="md-alt" className="adm-input" placeholder="Alt text (for new uploads)" value={alt} onChange={(e) => setAlt(e.target.value)} />
            </label>
            <label className={`adm-btn ${busy ? "opacity-50 pointer-events-none" : ""} cursor-pointer`}>
              <Icons.upload size={14} /> {busy ? "Uploading…" : "Upload image(s)"}
              <input
                type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
                onChange={(e) => { for (const f of Array.from(e.target.files ?? [])) upload(f); e.currentTarget.value = ""; }}
              />
            </label>
            <span className="text-blush/40">or</span>
            <input className="adm-input !w-72" placeholder="https://image-url…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Image URL" />
            <button className="adm-btn adm-btn-ghost" disabled={!/^https?:\/\/.+/.test(url)} onClick={async () => { if (await json({ action: "add-url", url, alt })) setUrl(""); }}>Add URL</button>
          </div>
          <p className="text-[0.78rem] text-blush/45 mt-3">JPG / PNG / WebP up to 5 MB each. Uploads are stored on the server (UPLOAD_DIR) and served via /api/media.</p>
          {msg && <p className="text-gold-2 text-[0.82rem] mt-2">{msg}</p>}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <input className="adm-input !w-64" placeholder="Search alt text or group…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search media" />
        <select className="adm-select !w-auto" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by group">
          <option value="">All groups ({media.length})</option>
          {groups.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <span className="text-[0.78rem] text-blush/45 ml-auto">{filtered.length} images</span>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2.5">
        {filtered.map((m) => (
          <div key={m.id} className="relative aspect-square bg-[#2A1C19] border border-blush/10 overflow-hidden group">
            <Image src={m.url} alt={m.alt} width={140} height={140} className="w-full h-full object-cover" unoptimized={m.local} />
            {m.local && <span className="pill pill-neutral absolute top-1 left-1">upload</span>}
            <button
              className="absolute top-1 right-1 w-6 h-6 bg-[#2A1C19]/85 text-blush grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete"
              onClick={() => confirm("Remove this image from the library? (Products keep their reference.)") && json({ action: "delete", id: m.id })}
            >
              <Icons.x size={12} />
            </button>
            <button
              className="absolute inset-x-0 bottom-0 bg-[#2A1C19]/85 text-[0.56rem] px-1.5 py-1 text-blush/80 truncate text-left"
              title="Click to edit alt text"
              onClick={() => {
                const next = prompt("Alt text (for SEO and accessibility):", m.alt);
                if (next !== null) json({ action: "alt", id: m.id, alt: next.trim() });
              }}
            >
              {m.alt || m.group}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
