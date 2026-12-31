import Link from "next/link";
import Image from "next/image";
import { Icons } from "@/components/icons";
import type { StoreSettings } from "@/lib/settings";

type FooterData = {
  settings: StoreSettings;
  categories: { key: string; name: string }[];
};

export default function Footer({ data }: { data: FooterData }) {
  const S = data.settings;
  return (
    <footer className="bg-mocha text-blush/75">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-12 py-16">
          <div>
            <Link href="/" aria-label="REHSA home">
              <Image src="/logo-gold.png" alt={S.brandName} width={130} height={38} style={{ height: 40, width: "auto" }} />
            </Link>
            <p className="text-sm leading-7 max-w-[300px] mt-5">{S.seoDescription}</p>
            <div className="flex gap-2.5 mt-6">
              {([["instagram", S.social.instagram], ["facebook", S.social.facebook], ["tiktok", S.social.tiktok], ["pinterest", S.social.pinterest]] as const).map(([k, href]) => {
                const I = Icons[k];
                return (
                  <a key={k} href={href} target="_blank" rel="noopener noreferrer" aria-label={k[0].toUpperCase() + k.slice(1)}
                     className="w-[38px] h-[38px] border border-blush/25 rounded-full grid place-items-center hover:bg-gold-3 hover:border-gold-3 hover:text-white hover:-translate-y-[3px] transition-all">
                    <I />
                  </a>
                );
              })}
            </div>
          </div>
          <div>
            <h6 className="text-[0.64rem] tracking-[0.3em] uppercase text-gold-2 mb-5 font-medium">Shop</h6>
            <ul className="text-[0.88rem] font-light space-y-2">
              {data.categories.map((c) => (
                <li key={c.key}><Link href={`/shop?cat=${c.key}`} className="hover:text-blush hover:pl-[5px] transition-all">{c.name}</Link></li>
              ))}
              <li><Link href="/collections" className="hover:text-blush hover:pl-[5px] transition-all">All Collections</Link></li>
            </ul>
          </div>
          <div>
            <h6 className="text-[0.64rem] tracking-[0.3em] uppercase text-gold-2 mb-5 font-medium">House</h6>
            <ul className="text-[0.88rem] font-light space-y-2">
              {[["/about", "Our Story"], ["/faq", "FAQ"], ["/contact", "Contact"], ["/account", "My Account"], ["/wishlist", "Wishlist"]].map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-blush hover:pl-[5px] transition-all">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h6 className="text-[0.64rem] tracking-[0.3em] uppercase text-gold-2 mb-5 font-medium">Atelier</h6>
            <ul className="text-[0.88rem] font-light space-y-3">
              <li className="flex gap-3"><span className="text-gold-2 mt-0.5 shrink-0"><Icons.phone /></span><a href={`tel:${S.contactPhone.replace(/\s/g, "")}`} className="hover:text-blush">{S.contactPhone}</a></li>
              <li className="flex gap-3"><span className="text-gold-2 mt-0.5 shrink-0"><Icons.mail /></span><a href={`mailto:${S.contactEmail}`} className="hover:text-blush">{S.contactEmail}</a></li>
              <li className="flex gap-3"><span className="text-gold-2 mt-0.5 shrink-0"><Icons.pin /></span><span>{S.addressLine}</span></li>
              <li className="flex gap-3"><span className="text-gold-2 mt-0.5 shrink-0"><Icons.clock /></span><span>Mon–Sat · 10am–8pm PKT</span></li>
            </ul>
            <h6 className="text-[0.64rem] tracking-[0.3em] uppercase text-gold-2 mt-7 mb-4 font-medium">Help</h6>
            <ul className="text-[0.88rem] font-light space-y-2">
              {[["/shipping", "Shipping Policy"], ["/returns", "Returns & Exchanges"], ["/privacy", "Privacy Policy"], ["/terms", "Terms & Conditions"]].map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-blush hover:pl-[5px] transition-all">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-blush/10 py-6 flex flex-wrap items-center justify-between gap-4 text-[0.74rem]">
          <span>© {new Date().getFullYear()} {S.brandName} — All rights reserved.</span>
          <div className="flex gap-2">
            {["Cash on Delivery", "Easypaisa", "Insured Delivery"].map((t) => (
              <span key={t} className="border border-blush/25 px-2.5 py-1 text-[0.62rem] tracking-[0.14em]">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
