"use client";
/* Checkout: customer details, payment methods (COD default / Easypaisa advance),
   receipt upload, live server-quoted totals, order submission via multipart form. */
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { Icons } from "@/components/icons";
import type { Quote } from "@/lib/types";
import type { StoreSettings } from "@/lib/settings";

type Cms = Record<string, unknown>;
type Zone = { city: string; codAvailable: boolean };

export default function CheckoutClient({
  cms, settings, zones, customer,
}: {
  cms: Cms;
  settings: StoreSettings;
  zones: Zone[];
  customer: { name: string; phone: string; email: string } | null;
}) {
  const { lines, coupon, setCoupon, clear } = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [payMethod, setPayMethod] = useState<"cod" | "easypaisa">("cod");
  const [city, setCity] = useState("");
  const [couponInput, setCouponInput] = useState(coupon ?? "");
  const [couponMsg, setCouponMsg] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [tid, setTid] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const fetchQuote = useCallback(async () => {
    if (!lines.length) { setQuote(null); return; }
    setLoading(true);
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines, couponCode: coupon, city, payMethod }),
    }).then((r) => r.json()).catch(() => null);
    setLoading(false);
    if (res) setQuote(res);
  }, [lines, coupon, city, payMethod]);

  useEffect(() => { fetchQuote(); }, [fetchQuote]);

  if (!lines.length) {
    return (
      <div className="text-center py-20">
        <div className="font-serif text-3xl mb-2">Your bag is empty</div>
        <p className="text-mocha/60">Add something beautiful before checking out.</p>
        <Link href="/shop" className="btn mt-6">Shop the Collection</Link>
      </div>
    );
  }

  const applyCoupon = async () => {
    const code = couponInput.trim() || null;
    setCoupon(code);
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines, couponCode: code, city, payMethod }),
    }).then((r) => r.json()).catch(() => null);
    if (!res) return;
    if (res.errors?.length) setCouponMsg(`⚠ ${res.errors[0]}`);
    else if (res.couponApplied) setCouponMsg(`✓ Code ${res.couponApplied} applied — you save Rs ${(res.couponDiscount ?? 0).toLocaleString("en-PK")}.`);
    else setCouponMsg("");
  };

  const handleProof = (f: File | null) => {
    if (!f) return;
    const okTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!okTypes.includes(f.type)) { setErrors(["Receipt must be a JPG, PNG or WebP image."]); return; }
    if (f.size > 5 * 1024 * 1024) { setErrors(["Receipt image must be under 5 MB."]); return; }
    setProofFile(f);
    setProofPreview(URL.createObjectURL(f));
    setErrors([]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const fd = new FormData(formRef.current!);
    const errs: string[] = [];

    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const address = String(fd.get("address") ?? "").trim();
    const area = String(fd.get("area") ?? "").trim();
    if (name.length < 2) errs.push("Please enter your full name.");
    if (!/^[0-9+\-\s()]{10,15}$/.test(phone)) errs.push("Please enter a valid mobile number (e.g. 0300-1234567).");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push("Please enter a valid email address.");
    if (address.length < 5) errs.push("Please enter your complete delivery address.");
    if (!city) errs.push("Please select your city.");
    if (!area) errs.push("Please enter your area / locality.");
    if (quote?.errors.length) errs.push(...quote.errors);
    if (payMethod === "easypaisa") {
      if (cms.epRequireProof !== false && !proofFile) errs.push("Please upload your Easypaisa payment receipt.");
      if (cms.epRequireTid !== false && !tid.trim()) errs.push("Please enter the transaction ID / reference number.");
      if (!confirmed) errs.push("Please tick the payment confirmation box.");
    }
    if (errs.length) { setErrors(errs); window.scrollTo({ top: 0, behavior: "smooth" }); return; }

    setSubmitting(true);
    const payload = {
      name, phone, email: email || undefined, address, city, area,
      postal: String(fd.get("postal") ?? ""), notes: String(fd.get("notes") ?? ""),
      payMethod, couponCode: coupon, tid: tid.trim(), confirmed: true,
      items: lines,
    };
    const body = new FormData();
    body.set("payload", JSON.stringify(payload));
    if (proofFile) body.set("proof", proofFile);

    const res = await fetch("/api/orders", { method: "POST", body }).then((r) => r.json()).catch(() => null);
    setSubmitting(false);
    if (res?.ok) {
      clear();
      window.location.href = `/confirmation?order=${res.orderNumber}`;
    } else {
      setErrors(res?.errors ?? ["Something went wrong. Please try again."]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const codZone = zones.find((z) => z.city === city);
  const codBlocked = payMethod === "cod" && codZone && !codZone.codAvailable;
  const epAmount = quote ? `Rs ${quote.total.toLocaleString("en-PK")}` : "—";
  const epSaved = quote ? quote.couponDiscount + quote.advanceDiscount : 0;

  return (
    <>
      <div className="alert alert-ok" role="status">
        <span className="mt-0.5"><Icons.sparkle /></span>
        <div>{String(cms.promoBox ?? "")}</div>
      </div>

      <form ref={formRef} onSubmit={submit} noValidate className="grid lg:grid-cols-[1.25fr_.9fr] gap-8 lg:gap-16 items-start">
        <div>
          {errors.length > 0 && (
            <div className="alert alert-warn" role="alert">
              <span className="mt-0.5"><Icons.sparkle /></span>
              <div>{errors.map((e, i) => <div key={i}>{e}</div>)}</div>
            </div>
          )}

          <h2 className="font-serif text-2xl mb-2">{String(cms.custHeading ?? "Delivery Details")}</h2>
          <p className="text-[0.78rem] text-mocha/55 mb-6">{String(cms.custNote ?? "")}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5">
            <div className="field"><label htmlFor="co-name">Full Name <span className="req">*</span></label><input id="co-name" name="name" required autoComplete="name" className="input" defaultValue={customer?.name ?? ""} /></div>
            <div className="field"><label htmlFor="co-phone">Mobile Number <span className="req">*</span></label><input id="co-phone" name="phone" required inputMode="tel" autoComplete="tel" placeholder="03XX-XXXXXXX" className="input" defaultValue={customer?.phone ?? ""} /></div>
            <div className="field md:col-span-2"><label htmlFor="co-email">Email <span className="opacity-55 lowercase tracking-normal normal-case font-light">(optional — for order updates)</span></label><input id="co-email" name="email" type="email" autoComplete="email" className="input" defaultValue={customer?.email ?? ""} /></div>
            <div className="field md:col-span-2"><label htmlFor="co-address">Complete Delivery Address <span className="req">*</span></label><input id="co-address" name="address" required autoComplete="street-address" placeholder="House, street, sector" className="input" /></div>
            <div className="field">
              <label htmlFor="co-city">City <span className="req">*</span></label>
              <select id="co-city" name="city" required className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">Select city…</option>
                {zones.map((z) => <option key={z.city} value={z.city}>{z.city}{!z.codAvailable ? " (advance payment only)" : ""}</option>)}
              </select>
            </div>
            <div className="field"><label htmlFor="co-area">Area / Locality <span className="req">*</span></label><input id="co-area" name="area" required placeholder="e.g. DHA Phase 5" className="input" /></div>
            <div className="field"><label htmlFor="co-postal">Postal Code <span className="opacity-55 lowercase tracking-normal normal-case font-light">(optional)</span></label><input id="co-postal" name="postal" inputMode="numeric" className="input" /></div>
            <div className="field md:col-span-2">
              <label htmlFor="co-notes">Delivery Instructions <span className="opacity-55 lowercase tracking-normal normal-case font-light">(optional)</span></label>
              <textarea id="co-notes" name="notes" className="textarea" placeholder={String(cms.notesPlaceholder ?? "")} />
            </div>
          </div>

          <h2 className="font-serif text-2xl mt-10 mb-5">Payment Method</h2>
          <div className="grid gap-3" role="radiogroup" aria-label="Payment method">
            {settings.codEnabled && (
              <label className={`block border cursor-pointer transition-all ${payMethod === "cod" ? "border-mocha shadow-[0_0_0_1px_#49332F]" : "border-mocha/10 bg-white hover:border-mocha/30"} ${codBlocked ? "opacity-50" : ""}`}>
                <span className="flex items-center gap-4 p-5">
                  <input type="radio" name="pay" value="cod" className="sr-only" checked={payMethod === "cod"} onChange={() => setPayMethod("cod")} disabled={codBlocked} />
                  <span className={`w-[18px] h-[18px] rounded-full border ${payMethod === "cod" ? "border-mocha" : "border-mocha/30"} relative`}>
                    {payMethod === "cod" && <span className="absolute inset-1 rounded-full bg-mocha" />}
                  </span>
                  <span className="text-gold-3"><Icons.wallet /></span>
                  <span>
                    <span className="block font-medium text-[0.95rem]">{String(cms.codLabel ?? "Cash on Delivery")}</span>
                    <span className="block text-[0.76rem] text-mocha/55">{codBlocked ? "Not available in this city — advance payment required." : String(cms.codDesc ?? "")}</span>
                  </span>
                  <span className="badge badge-outline ml-auto">Default</span>
                </span>
              </label>
            )}

            {settings.easypaisaEnabled && (
              <label className={`block border cursor-pointer transition-all ${payMethod === "easypaisa" ? "border-mocha shadow-[0_0_0_1px_#49332F]" : "border-mocha/10 bg-white hover:border-mocha/30"}`}>
                <span className="flex items-center gap-4 p-5">
                  <input type="radio" name="pay" value="easypaisa" className="sr-only" checked={payMethod === "easypaisa"} onChange={() => setPayMethod("easypaisa")} />
                  <span className={`w-[18px] h-[18px] rounded-full border ${payMethod === "easypaisa" ? "border-mocha" : "border-mocha/30"} relative`}>
                    {payMethod === "easypaisa" && <span className="absolute inset-1 rounded-full bg-mocha" />}
                  </span>
                  <span className="text-gold-3"><Icons.phone /></span>
                  <span>
                    <span className="block font-medium text-[0.95rem]">
                      {String(cms.epLabel ?? "Easypaisa Advance Payment")}
                      <span className="badge badge-gold ml-2">Save {settings.advanceDiscountPct}%</span>
                    </span>
                    <span className="block text-[0.76rem] text-mocha/55">{String(cms.epDesc ?? "")}</span>
                  </span>
                </span>
              </label>
            )}
          </div>

          {payMethod === "easypaisa" && (
            <div className="border-t border-dashed border-mocha/10 bg-blush-2 p-6 mt-1">
              <h3 className="font-serif text-xl mb-4">{String(cms.epHeading ?? "Easypaisa Payment Details")}</h3>
              <div className="bg-white border border-gold-2 px-6 py-5">
                <p className="text-sm mb-4">{String(cms.epStep1 ?? "")}</p>
                <div className="flex justify-between items-center gap-4 py-2">
                  <span className="text-[0.68rem] tracking-[0.2em] uppercase text-mocha/55">Account Name</span>
                  <b className="text-[0.98rem]">{String(cms.epName ?? "")}</b>
                </div>
                <div className="flex justify-between items-center gap-4 py-2">
                  <span className="text-[0.68rem] tracking-[0.2em] uppercase text-mocha/55">Easypaisa Number</span>
                  <span className="flex items-center gap-2.5">
                    <b className="text-[0.98rem] font-mono">{String(cms.epNumber ?? "")}</b>
                    <button
                      type="button"
                      className="border border-gold-3 text-gold-3 text-[0.6rem] tracking-[0.2em] uppercase px-3 py-1.5 hover:bg-gold-3 hover:text-white transition-all inline-flex items-center gap-1.5"
                      onClick={async (e) => {
                        try { await navigator.clipboard.writeText(String(cms.epNumber ?? "")); (e.target as HTMLElement).textContent = "✓ Copied"; setTimeout(() => (e.target as HTMLElement).textContent = "Copy", 1800); } catch {}
                      }}
                    >
                      <Icons.copy /> Copy
                    </button>
                  </span>
                </div>
                <div className="flex justify-between items-center gap-4 py-2">
                  <span className="text-[0.68rem] tracking-[0.2em] uppercase text-mocha/55">Amount to Send</span>
                  <b className="font-serif text-3xl">{epAmount}</b>
                </div>
                <div className="flex justify-between items-center gap-4 pt-3 mt-2 border-t border-dashed border-mocha/10">
                  <span className="text-[0.68rem] tracking-[0.2em] uppercase text-mocha/55">You Save</span>
                  <span className="bg-mocha text-gold-2 px-4 py-1.5 text-[0.68rem] tracking-[0.16em]">Rs {epSaved.toLocaleString("en-PK")}</span>
                </div>
              </div>

              <p className="text-sm mt-5">{String(cms.epStep2 ?? "")}</p>
              <div className="field mt-3">
                <label>
                  Payment Receipt (screenshot / photo) {cms.epRequireProof !== false ? <span className="req">*</span> : <span className="opacity-55 lowercase tracking-normal normal-case font-light">(optional)</span>}
                </label>
                {proofPreview ? (
                  <div className="flex gap-4 items-center bg-white border border-mocha/10 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={proofPreview} alt="Payment receipt preview" className="w-16 h-16 object-cover" />
                    <div className="flex-1 min-w-0 text-[0.76rem]">
                      <b>Receipt attached</b><br />
                      <span className="text-mocha/55">{proofFile?.name} · {((proofFile?.size ?? 0) / 1024).toFixed(0)} KB</span>
                    </div>
                    <button type="button" className="text-[0.66rem] tracking-[0.14em] uppercase text-mocha/55 hover:text-mocha inline-flex items-center gap-1" onClick={() => { setProofFile(null); setProofPreview(null); if (fileRef.current) fileRef.current.value = ""; }}>
                      <Icons.trash /> Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="w-full border-[1.5px] border-dashed border-mocha/30 bg-white py-7 px-5 text-center hover:border-gold hover:bg-blush transition-colors"
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); handleProof(e.dataTransfer.files?.[0] ?? null); }}
                  >
                    <span className="grid place-items-center text-gold-3 mb-2"><Icons.upload size={24} /></span>
                    <span className="block text-sm">Click or drop your receipt image here</span>
                    <span className="block text-[0.7rem] text-mocha/55 mt-1">JPG / PNG / WebP · up to 5 MB</span>
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => handleProof(e.target.files?.[0] ?? null)} />
                  </button>
                )}
              </div>
              <div className="field">
                <label htmlFor="co-tid">
                  Transaction ID / Reference Number {cms.epRequireTid !== false ? <span className="req">*</span> : <span className="opacity-55 lowercase tracking-normal normal-case font-light">(optional)</span>}
                </label>
                <input id="co-tid" className="input" placeholder="e.g. 43218765" value={tid} onChange={(e) => setTid(e.target.value)} />
              </div>
              <label className="check">
                <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                <span>{String(cms.epConfirmNote ?? "")}</span>
              </label>
              <p className="text-[0.78rem] text-mocha/55 mt-4">{String(cms.epStep3 ?? "")}</p>
              {cms.epWhats ? (
                <p className="text-sm mt-3">
                  {String(cms.epAssist ?? "")}{" "}
                  <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-gold-3 border-b border-gold-3 pb-0.5">
                    <Icons.whatsapp size={16} /> {String(cms.epWhats)}
                  </a>
                </p>
              ) : null}
            </div>
          )}

          <button type="submit" className="btn btn-solid w-full justify-center mt-8" disabled={submitting || loading}>
            {submitting ? "Placing your order…" : <>Place Order — {quote ? <span className="normal-case">Rs {quote.total.toLocaleString("en-PK")}</span> : "…"}</>}
          </button>
          <p className="text-[0.78rem] text-center text-mocha/55 mt-3 flex items-center justify-center gap-2">
            <Icons.shield size={15} /> Prices verified at checkout · Your data is never shared
          </p>
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-[96px] order-first lg:order-none">
          <div className="card p-7">
            <h2 className="font-serif text-xl mb-4">Order Summary</h2>
            {quote?.items.map((it) => (
              <div key={`${it.sku}|${it.variant}`} className="flex gap-4 py-3.5 border-b border-mocha/10">
                <div className="w-[62px] h-[76px] bg-blush overflow-hidden shrink-0">
                  {it.image && <Image src={it.image} alt={it.name} width={62} height={76} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-serif text-[1.02rem] leading-tight">{it.name}</div>
                  <div className="text-[0.7rem] text-mocha/55">{it.variant} · Qty {it.qty}</div>
                </div>
                <span className="text-sm">Rs {it.lineTotal.toLocaleString("en-PK")}</span>
              </div>
            ))}

            <div className="flex gap-2 mt-4 mb-2">
              <input
                className="input !py-2.5 text-sm flex-1" placeholder="Discount code" value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)} aria-label="Discount code"
              />
              <button type="button" className="btn btn-sm" onClick={applyCoupon}>Apply</button>
            </div>
            {couponMsg && <p className={`text-[0.78rem] mb-2 ${couponMsg.startsWith("✓") ? "text-gold-3" : "text-taupe"}`}>{couponMsg}</p>}

            {quote && (
              <div className="mt-3">
                <div className="flex justify-between py-1.5 text-sm"><span>Subtotal</span><span>Rs {quote.subtotal.toLocaleString("en-PK")}</span></div>
                {quote.couponDiscount > 0 && (
                  <div className="flex justify-between py-1.5 text-sm text-gold-3"><span>Coupon ({quote.couponApplied})</span><span>−Rs {quote.couponDiscount.toLocaleString("en-PK")}</span></div>
                )}
                {quote.advanceDiscount > 0 && (
                  <div className="flex justify-between py-1.5 text-sm text-gold-3">
                    <span>{String(cms.epDiscountLabel ?? "Advance Discount")} ({settings.advanceDiscountPct}%)</span>
                    <span>−Rs {quote.advanceDiscount.toLocaleString("en-PK")}</span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 text-sm">
                  <span>{city ? `Shipping to ${city}` : "Shipping"}</span>
                  <span>{quote.shippingFee === 0 ? "Complimentary" : `Rs ${quote.shippingFee.toLocaleString("en-PK")}`}</span>
                </div>
                <div className="flex justify-between items-center pt-3 mt-2 border-t border-mocha/30 font-medium">
                  <span>Total Payable</span>
                  <span className="font-serif text-2xl">Rs {quote.total.toLocaleString("en-PK")}</span>
                </div>
                <p className="text-[0.78rem] text-mocha/55 mt-2 flex items-center gap-1.5">
                  <Icons.truck size={15} /> Estimated delivery: <b>{quote.etaDays}</b>
                  {!quote.codAvailable && <b> · COD unavailable in this city</b>}
                </p>
              </div>
            )}
          </div>
        </aside>
      </form>
    </>
  );
}
