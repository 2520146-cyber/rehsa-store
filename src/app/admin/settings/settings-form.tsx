"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";
import type { StoreSettings } from "@/lib/settings";

export default function SettingsForm({
  settings, admins, currentAdmin, isOwner, defaultFee,
}: {
  settings: StoreSettings;
  admins: { username: string; name: string; role: string }[];
  currentAdmin: { username: string } | null;
  isOwner: boolean;
  defaultFee: number;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [pw, setPw] = useState("");
  const [form, setForm] = useState({
    brandName: settings.brandName, tagline: settings.tagline,
    contactPhone: settings.contactPhone, whatsappNumber: settings.whatsappNumber,
    contactEmail: settings.contactEmail, addressLine: settings.addressLine,
    socialInstagram: settings.social.instagram, socialFacebook: settings.social.facebook,
    socialTiktok: settings.social.tiktok, socialPinterest: settings.social.pinterest,
    currency: settings.currency, currencySymbol: settings.currencySymbol,
    seoTitle: settings.seoTitle, seoDescription: settings.seoDescription,
    announcement: settings.announcement, announcementLink: settings.announcementLink,
    announcementEnabled: settings.announcementEnabled, maintenanceMode: settings.maintenanceMode,
    freeShipThreshold: settings.freeShipThreshold, defaultShipFee: defaultFee,
    codEnabled: settings.codEnabled, easypaisaEnabled: settings.easypaisaEnabled,
  });

  const save = async () => {
    const patch: Record<string, unknown> = {
      brandName: form.brandName, tagline: form.tagline,
      contactPhone: form.contactPhone, whatsappNumber: form.whatsappNumber,
      contactEmail: form.contactEmail, addressLine: form.addressLine,
      social: { instagram: form.socialInstagram, facebook: form.socialFacebook, tiktok: form.socialTiktok, pinterest: form.socialPinterest },
      currency: form.currency, currencySymbol: form.currencySymbol,
      seoTitle: form.seoTitle, seoDescription: form.seoDescription,
      announcement: form.announcement, announcementLink: form.announcementLink,
      announcementEnabled: form.announcementEnabled, maintenanceMode: form.maintenanceMode,
      freeShipThreshold: form.freeShipThreshold, defaultShipFee: form.defaultShipFee,
    };
    const res = await fetch("/api/admin/content", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "settings-save", patch }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg("Settings saved — storefront refreshed."); router.refresh(); }
    else setMsg(res?.error ?? "Save failed.");
  };

  const changePassword = async () => {
    if (pw.length < 8) { setMsg("Password must be at least 8 characters."); return; }
    const res = await fetch("/api/admin/password", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ next: pw }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.ok) { setMsg("Password updated."); setPw(""); }
    else setMsg(res?.error ?? "Update failed.");
  };

  const exportDb = async () => {
    const res = await fetch("/api/admin/export").then((r) => r.json()).catch(() => null);
    if (res?.ok) {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `rehsa-db-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    } else setMsg("Export failed.");
  };

  const F = (props: { k: keyof typeof form; label: string; type?: string }) => (
    <div className="adm-field">
      <label htmlFor={`st-${props.k}`}>{props.label}</label>
      <input
        id={`st-${props.k}`} type={props.type ?? "text"} className="adm-input"
        value={String(form[props.k])}
        onChange={(e) => setForm({ ...form, [props.k]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="grid xl:grid-cols-[1.35fr_.65fr] gap-4 items-start">
      <div>
        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Brand &amp; Contact</span></div>
          <div className="p-5 grid md:grid-cols-2 gap-x-5">
            <F k="brandName" label="Brand name" />
            <F k="tagline" label="Tagline" />
            <F k="contactPhone" label="Contact phone" />
            <F k="whatsappNumber" label="WhatsApp number (92…)" />
            <F k="contactEmail" label="Email" />
            <F k="addressLine" label="Address" />
            <F k="socialInstagram" label="Instagram URL" />
            <F k="socialFacebook" label="Facebook URL" />
            <F k="socialTiktok" label="TikTok URL" />
            <F k="socialPinterest" label="Pinterest URL" />
          </div>
        </div>

        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Store</span></div>
          <div className="p-5 grid md:grid-cols-2 gap-x-5">
            <F k="currencySymbol" label="Currency symbol" />
            <F k="currency" label="Currency code" />
            <div className="adm-field md:col-span-2"><label htmlFor="st-ann">Announcement bar text</label><input id="st-ann" className="adm-input" value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} /></div>
            <div className="adm-field md:col-span-2"><label htmlFor="st-annl">Announcement link</label><input id="st-annl" className="adm-input" value={form.announcementLink} onChange={(e) => setForm({ ...form, announcementLink: e.target.value })} /></div>
            <label className="adm-check mb-4"><input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} /><span className="text-blush">Show announcement bar</span></label>
            <label className="adm-check mb-4"><input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} /><span className="text-blush"><b>Maintenance mode</b> — close the storefront to visitors</span></label>
            <F k="freeShipThreshold" label="Free shipping threshold (Rs)" type="number" />
            <F k="defaultShipFee" label="Default shipping fee (Rs)" type="number" />
            <label className="adm-check mb-2"><input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} /><span className="text-blush">Cash on Delivery enabled</span></label>
            <label className="adm-check mb-2"><input type="checkbox" checked={form.easypaisaEnabled} onChange={(e) => setForm({ ...form, easypaisaEnabled: e.target.checked })} /><span className="text-blush">Easypaisa advance payment enabled</span></label>
          </div>
        </div>

        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">SEO Defaults</span></div>
          <div className="p-5">
            <div className="adm-field"><label htmlFor="st-seot">Default title</label><input id="st-seot" className="adm-input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></div>
            <div className="adm-field"><label htmlFor="st-seod">Default description</label><textarea id="st-seod" className="adm-textarea" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></div>
          </div>
        </div>
      </div>

      <div>
        <div className="adm-card p-5 mb-4 xl:sticky xl:top-24">
          <button className="adm-btn w-full justify-center" onClick={save}>Save All Settings</button>
          {msg && <p className={`text-[0.82rem] mt-3 ${msg.includes("failed") || msg.includes("must be") ? "text-[#DE9C93]" : "text-gold-2"}`}>{msg}</p>}
        </div>

        <div className="adm-card mb-4">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Team &amp; Security</span></div>
          <div className="p-5">
            {admins.map((a) => (
              <div className="adm-kv" key={a.username}>
                <span className="k">{a.name}<br /><span className="font-mono text-[0.72rem]">{a.username}</span></span>
                <span className="v"><span className={`pill ${a.role === "owner" ? "pill-verified" : "pill-neutral"}`}>{a.role}</span></span>
              </div>
            ))}
            {!isOwner && <p className="text-[0.78rem] text-blush/45 mt-3">Only owners can manage team members. Your role has limited access.</p>}
            <div className="adm-field mt-4">
              <label htmlFor="st-pw">Change your password{currentAdmin ? ` (${currentAdmin.username})` : ""}</label>
              <input id="st-pw" type="password" className="adm-input" placeholder="New password (min 8 chars)" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
            <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={changePassword}>Update password</button>
            <div className="mt-5 pt-4 border-t border-blush/10">
              <span className="text-[0.64rem] tracking-[0.18em] uppercase text-blush/55 block mb-2">Data tools</span>
              <div className="flex flex-wrap gap-2">
                <button className="adm-btn adm-btn-ghost adm-btn-sm" onClick={exportDb}><Icons.upload size={13} /> Export data (JSON)</button>
              </div>
              <span className="text-[0.72rem] text-blush/40 block mt-2">Export includes products, orders, customers, CMS content and settings.</span>
            </div>
          </div>
        </div>

        <div className="adm-card p-5 text-[0.78rem] text-blush/55 leading-relaxed">
          <Icons.shield size={16} /> Security in force: bcrypt password hashing · JWT session cookies (httpOnly, SameSite) · login rate limiting (5 attempts / 10 min) · role-based admin routes (owner / manager / staff) · audit logging · server-side price recomputation · file-type + size + magic-byte validation on all uploads · payment proofs served only to authenticated admins.
        </div>
      </div>
    </div>
  );
}
