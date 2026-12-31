"use client";
/* Site chrome: announcement bar, nav with mega-menu, search overlay, cart drawer, WhatsApp float */
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { Icons } from "@/components/icons";
import type { StoreSettings } from "@/lib/settings";

type NavData = {
  settings: StoreSettings;
  categories: { key: string; name: string }[];
  collections: { key: string; name: string }[];
  megaImage: { url: string; name: string } | null;
};

type DrawerProduct = { sku: string; name: string; variant: string; qty: number; unit: number; image: string | null; stock: number };

export default function SiteChrome({ data, children }: { data: NavData; children: React.ReactNode }) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings } = data;
  const S = settings;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      {S.announcementEnabled && (
        <div className="bg-mocha text-blush relative z-50 text-center py-2.5 px-4 overflow-hidden">
          <p className="text-[0.62rem] md:text-[0.66rem] tracking-[0.18em] md:tracking-[0.3em] uppercase font-normal leading-relaxed break-words">
            {S.announcement}
            {S.announcementLink ? (
              <>
                {" — "}
                <Link href={S.announcementLink} className="underline underline-offset-[3px]">Shop now</Link>
              </>
            ) : null}
          </p>
        </div>
      )}

      <header className={`sticky top-0 z-40 border-b transition-all duration-300 ${scrolled ? "border-mocha/10 shadow-[0_12px_40px_-20px_rgba(73,51,47,0.25)] bg-blush-2/95" : "border-transparent bg-blush-2/90"} backdrop-blur-xl`}>
        <div className="max-w-[1320px] mx-auto px-4 md:px-12 h-[76px] flex items-center justify-between gap-6">
          <button className="w-[42px] h-[42px] grid place-items-center hover:bg-blush lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Icons.menu />
          </button>

          <Link href="/" className="shrink-0" aria-label={`${S.brandName} home`}>
            <Image src="/logo.png" alt={S.brandName} width={140} height={42} priority className={`transition-all ${scrolled ? "h-7 w-auto" : "h-9 w-auto"}`} style={{ height: scrolled ? 28 : 36, width: "auto" }} />
          </Link>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            <Link href="/" className="nav-link">Home</Link>
            <div className="relative" onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
              <Link href="/shop" className="nav-link">Shop</Link>
              <div className={`absolute left-1/2 -translate-x-1/2 top-full pt-4 ${megaOpen ? "" : "pointer-events-none"}`}>
                <div className={`bg-white border-t border-mocha/10 shadow-[0_18px_50px_-18px_rgba(73,51,47,0.18)] transition-all duration-300 ${megaOpen ? "opacity-100 translate-y-0 visible" : "opacity-0 translate-y-2 invisible"}`}>
                  <div className="w-[min(1080px,90vw)] mx-auto grid grid-cols-[1.1fr_1.1fr_.8fr_1.2fr] gap-12 py-10 px-10">
                    <div>
                      <h5 className="text-[0.62rem] font-medium tracking-[0.3em] uppercase text-gold-3 mb-4">By Category</h5>
                      <div className="grid gap-0.5">
                        {data.categories.map((c) => (
                          <Link key={c.key} href={`/shop?cat=${c.key}`} className="text-[0.92rem] font-light text-mocha/70 hover:text-mocha transition-all py-1">{c.name}</Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[0.62rem] font-medium tracking-[0.3em] uppercase text-gold-3 mb-4">By Collection</h5>
                      <div className="grid gap-0.5">
                        {data.collections.map((c) => (
                          <Link key={c.key} href={`/shop?collection=${c.key}`} className="text-[0.92rem] font-light text-mocha/70 hover:text-mocha transition-all py-1">{c.name}</Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[0.62rem] font-medium tracking-[0.3em] uppercase text-gold-3 mb-4">Discover</h5>
                      <div className="grid gap-0.5 text-[0.92rem] font-light text-mocha/70">
                        <Link href="/new" className="hover:text-mocha py-1">New Arrivals</Link>
                        <Link href="/best" className="hover:text-mocha py-1">Best Sellers</Link>
                        <Link href="/shop?onsale=1" className="hover:text-mocha py-1">On Sale</Link>
                        <Link href="/shop?tag=bridal" className="hover:text-mocha py-1">Bridal</Link>
                        <Link href="/shop?tag=pearl" className="hover:text-mocha py-1">Pearls</Link>
                        <Link href="/faq" className="hover:text-mocha py-1">FAQ</Link>
                      </div>
                    </div>
                    {data.megaImage && (
                      <Link href="/shop?collection=eclat" className="group block relative overflow-hidden">
                        <div className="aspect-[4/5] overflow-hidden">
                          <Image src={data.megaImage.url} alt={data.megaImage.name} width={400} height={500} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-6 pt-16 bg-gradient-to-t from-mocha/75 to-transparent text-blush">
                          <span className="block text-[0.64rem] tracking-[0.26em] uppercase opacity-85">Featured</span>
                          <span className="font-serif text-2xl">{data.megaImage.name}</span>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <Link href="/collections" className="nav-link">Collections</Link>
            <Link href="/new" className="nav-link text-gold-3">New Arrivals</Link>
            <Link href="/best" className="nav-link">Best Sellers</Link>
            <Link href="/about" className="nav-link">About</Link>
            <Link href="/contact" className="nav-link">Contact</Link>
          </nav>

          <div className="flex items-center gap-1">
            <button className="w-[42px] h-[42px] grid place-items-center hover:bg-blush" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <Icons.search />
            </button>
            <Link href="/account" className="w-[42px] h-[42px] grid place-items-center hover:bg-blush" aria-label="Account"><Icons.user /></Link>
            <Link href="/wishlist" className="relative w-[42px] h-[42px] grid place-items-center hover:bg-blush" aria-label="Wishlist">
              <Icons.heart />
              <WishBadge />
            </Link>
            <CartButton />
          </div>
        </div>
      </header>

      {searchOpen && <SearchOverlay settings={S} onClose={() => setSearchOpen(false)} />}

      {mobileOpen && <MobileNav data={data} onClose={() => setMobileOpen(false)} />}

      <CartDrawer settings={S} />

      {children}

      <a
        href={`https://wa.me/${S.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-5 bottom-5 z-40 w-[52px] h-[52px] rounded-full bg-mocha text-gold-2 grid place-items-center shadow-[0_30px_70px_-25px_rgba(73,51,47,0.28)] hover:-translate-y-1 hover:bg-mocha-2 transition-all"
      >
        <Icons.whatsapp size={22} />
      </a>

      <style jsx global>{`
        .nav-link { position: relative; font-size: .7rem; font-weight: 500; letter-spacing: .24em; text-transform: uppercase; color: rgba(73,51,47,.7); padding: .4rem 0; transition: color .3s; }
        .nav-link:hover, .nav-link.active { color: #49332F; }
        .nav-link::after { content: ''; position: absolute; left: 0; bottom: 0; height: 1px; width: 100%; background: #C5A46D; transform: scaleX(0); transition: transform .45s cubic-bezier(.22,1,.36,1); }
        .nav-link:hover::after, .nav-link.active::after { transform: scaleX(1); }
      `}</style>
    </>
  );
}

function CartButton() {
  const lines = useCart((s) => s.lines);
  const openDrawer = useCart((s) => s.openDrawer);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return (
    <button className="relative w-[42px] h-[42px] grid place-items-center hover:bg-blush" aria-label="Shopping bag" onClick={openDrawer}>
      <Icons.bag />
      {count > 0 && (
        <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-gold-3 text-white text-[0.58rem] font-semibold grid place-items-center">
          {count}
        </span>
      )}
    </button>
  );
}

function WishBadge() {
  const wish = useCart((s) => s.wish);
  if (!wish.length) return null;
  return (
    <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-gold-3 text-white text-[0.58rem] font-semibold grid place-items-center">
      {wish.length}
    </span>
  );
}

function SearchOverlay({ settings, onClose }: { settings: StoreSettings; onClose: () => void }) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] bg-mocha text-blush pt-10 px-6 pb-8" role="dialog" aria-label="Search">
      <div className="max-w-[1320px] mx-auto flex items-center gap-4">
        <span className="text-gold-2"><Icons.search size={24} /></span>
        <form
          className="flex-1"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) window.location.href = `/shop?q=${encodeURIComponent(q.trim())}`; }}
        >
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search rings, pearls, bridal…"
            aria-label="Search products"
            className="w-full bg-transparent border-0 border-b border-blush/35 focus:border-gold-2 outline-none font-serif text-[clamp(1.3rem,3vw,2rem)] font-light py-2 placeholder:text-blush/40"
          />
        </form>
        <button className="w-10 h-10 grid place-items-center text-blush/80 hover:text-blush" aria-label="Close search" onClick={onClose}><Icons.x size={22} /></button>
      </div>
      <div className="max-w-[1320px] mx-auto mt-6 flex flex-wrap gap-2">
        {["Rings", "Necklaces", "Pearl", "Bridal", "Earrings"].map((t) => (
          <button key={t} onClick={() => { window.location.href = `/shop?q=${encodeURIComponent(t)}`; }} className="text-[0.68rem] tracking-[0.14em] uppercase text-blush/65 border border-blush/25 px-4 py-1.5 hover:bg-blush hover:text-mocha hover:border-blush transition-all">
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function MobileNav({ data, onClose }: { data: NavData; onClose: () => void }) {
  const links = [
    { href: "/", label: "Home", sub: "Start" },
    { href: "/shop", label: "Shop", sub: "All jewellery" },
    { href: "/collections", label: "Collections", sub: "Five worlds" },
    { href: "/new", label: "New Arrivals", sub: "Just landed" },
    { href: "/best", label: "Best Sellers", sub: "Most loved" },
  ];
  return (
    <div className="fixed inset-0 z-[70] bg-blush-2 flex flex-col overflow-y-auto" role="dialog" aria-label="Menu">
      <div className="h-[76px] flex items-center justify-between px-5 border-b border-mocha/10 shrink-0">
        <Image src="/logo.png" alt="REHSA" width={110} height={32} style={{ height: 30, width: "auto" }} />
        <button className="w-10 h-10 grid place-items-center" aria-label="Close menu" onClick={onClose}><Icons.x size={22} /></button>
      </div>
      <div className="p-6 pb-12">
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={onClose} className="flex items-center justify-between font-serif text-[1.7rem] py-3.5 border-b border-mocha/10">
            {l.label}
            <span className="text-[0.62rem] tracking-[0.26em] uppercase text-gold-3 font-sans">{l.sub}</span>
          </Link>
        ))}
        <div className="mt-8">
          <div className="text-[0.62rem] tracking-[0.3em] uppercase text-mocha/55 mb-3">Categories</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
            {data.categories.map((c) => (
              <Link key={c.key} href={`/shop?cat=${c.key}`} onClick={onClose} className="text-[0.95rem] font-light text-mocha/70 py-1">{c.name}</Link>
            ))}
          </div>
        </div>
        <div className="mt-8">
          <div className="text-[0.62rem] tracking-[0.3em] uppercase text-mocha/55 mb-3">House</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
            {[["/about", "About"], ["/contact", "Contact"], ["/faq", "FAQ"], ["/account", "Account"], ["/wishlist", "Wishlist"]].map(([href, label]) => (
              <Link key={href} href={href} onClick={onClose} className="text-[0.95rem] font-light text-mocha/70 py-1">{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- cart drawer ---------------- */
function CartDrawer({ settings }: { settings: StoreSettings }) {
  const { lines, drawerOpen, closeDrawer, setQty, remove } = useCart();
  const [products, setProducts] = useState<Record<string, DrawerProduct>>({});
  const [subtotal, setSubtotal] = useState(0);
  const [freeThreshold, setFreeThreshold] = useState(settings.freeShipThreshold);

  useEffect(() => { setFreeThreshold(settings.freeShipThreshold); }, [settings.freeShipThreshold]);

  useEffect(() => {
    let live = true;
    (async () => {
      if (!lines.length) { if (live) { setProducts({}); setSubtotal(0); } return; }
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines }),
      }).then((r) => r.json()).catch(() => null);
      if (!live || !res) return;
      const map: Record<string, DrawerProduct> = {};
      for (const it of res.items ?? []) {
        const prod = await fetch(`/api/product-by-sku/${encodeURIComponent(it.sku)}`).then((r) => r.json()).catch(() => null);
        map[`${it.sku}|${it.variant}`] = { ...it, image: it.image, stock: prod?.stock ?? 99 };
      }
      setProducts(map);
      setSubtotal(res.subtotal ?? 0);
    })();
    return () => { live = false; };
  }, [lines]);

  if (!drawerOpen) return null;

  const remaining = Math.max(0, freeThreshold - subtotal);
  const count = lines.reduce((n, l) => n + l.qty, 0);

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-mocha/45" onClick={closeDrawer} />
      <div className="absolute top-0 right-0 bottom-0 w-[min(440px,100vw)] bg-blush-2 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-mocha/10 shrink-0">
          <span className="font-serif text-2xl">Your Bag {count > 0 && <span className="text-mocha/50 text-base font-sans">({count})</span>}</span>
          <button className="w-10 h-10 grid place-items-center hover:bg-blush" aria-label="Close bag" onClick={closeDrawer}><Icons.x /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="text-center py-16">
              <div className="font-serif text-2xl mb-2">Your bag is empty</div>
              <p className="text-sm text-mocha/60">Beautiful things await.</p>
              <Link href="/shop" onClick={closeDrawer} className="btn btn-sm mt-6 inline-flex">Shop the Collection</Link>
            </div>
          ) : (
            <>
              <div className="mt-4 mb-2">
                <div className="text-[0.72rem] text-mocha/70 mb-1.5">
                  {remaining > 0
                    ? <>Add <b className="font-medium">Rs {remaining.toLocaleString("en-PK")}</b> more for complimentary delivery</>
                    : <span className="text-gold-3">✓ You have unlocked complimentary delivery</span>}
                </div>
                <div className="h-[3px] bg-rose-2 relative">
                  <div className="absolute inset-y-0 left-0 bg-gold transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%` }} />
                </div>
              </div>
              {lines.map((l) => {
                const p = products[`${l.sku}|${l.variant}`];
                return (
                  <div key={`${l.sku}|${l.variant}`} className="flex gap-4 py-4 border-b border-mocha/10">
                    <div className="w-[78px] h-[96px] bg-blush shrink-0 overflow-hidden">
                      {p?.image && <Image src={p.image} alt={p.name} width={78} height={96} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-serif text-lg leading-tight">{p?.name ?? l.sku}</div>
                      <div className="text-[0.72rem] text-mocha/55 mt-0.5">{l.variant}</div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex border border-mocha/30 bg-white">
                          <button className="w-10 grid place-items-center hover:bg-blush" aria-label="Decrease quantity" onClick={() => setQty(l.sku, l.variant, l.qty - 1, p?.stock)}><Icons.minus /></button>
                          <span className="w-10 text-center text-sm">{l.qty}</span>
                          <button className="w-10 grid place-items-center hover:bg-blush" aria-label="Increase quantity" onClick={() => setQty(l.sku, l.variant, l.qty + 1, p?.stock)}><Icons.plus /></button>
                        </div>
                        <b className="text-[0.95rem]">Rs {((p?.unit ?? 0) * l.qty).toLocaleString("en-PK")}</b>
                      </div>
                      <button className="text-[0.66rem] tracking-[0.18em] uppercase text-mocha/55 hover:text-mocha mt-2" onClick={() => remove(l.sku, l.variant)}>Remove</button>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-mocha/10 px-6 py-5 bg-white shrink-0">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-mocha/60">Subtotal</span>
              <b>Rs {subtotal.toLocaleString("en-PK")}</b>
            </div>
            <p className="text-[0.78rem] text-mocha/55 mb-4">Shipping calculated at checkout{subtotal >= freeThreshold ? " — free" : ""}.</p>
            <Link href="/checkout" onClick={closeDrawer} className="btn btn-solid w-full justify-center">Checkout — <span className="normal-case">Rs {(subtotal).toLocaleString("en-PK")}</span></Link>
            <Link href="/cart" onClick={closeDrawer} className="btn w-full justify-center mt-2.5">View Bag</Link>
          </div>
        )}
      </div>
    </div>
  );
}
