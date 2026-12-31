import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { Icons } from "@/components/icons";
import ContactForm from "./contact-form";

export const metadata: Metadata = { title: "Contact the Atelier" };

export default async function ContactPage() {
  const S = await getSettings();
  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Contact</span></p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">Contact the Atelier</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12 grid md:grid-cols-[1fr_1.15fr] gap-10 md:gap-16">
          <div>
            <ul>
              {[
                [<Icons.whatsapp key="w" size={18} />, "WhatsApp — fastest", <a key="a" href={`https://wa.me/${S.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold-3">+{S.whatsappNumber}</a>],
                [<Icons.phone key="p" />, "Phone", <a key="a" href={`tel:${S.contactPhone.replace(/\s/g, "")}`} className="hover:text-gold-3">{S.contactPhone}</a>],
                [<Icons.mail key="m" />, "Email", <a key="a" href={`mailto:${S.contactEmail}`} className="hover:text-gold-3">{S.contactEmail}</a>],
                [<Icons.pin key="pn" />, "Atelier", <span key="a">{S.addressLine}</span>],
                [<Icons.clock key="c" />, "Hours", <span key="a">Mon–Sat · 10am–8pm PKT</span>],
              ].map(([icon, label, value], i) => (
                <li key={i} className="flex gap-4 py-4 border-b border-mocha/10">
                  <span className="text-gold-3 mt-1 shrink-0">{icon as React.ReactNode}</span>
                  <div>
                    <b className="block">{label as string}</b>
                    {value as React.ReactNode}
                  </div>
                </li>
              ))}
            </ul>
            <div className="alert alert-info mt-6">
              <span className="mt-0.5"><Icons.sparkle /></span>
              <div>Bridal consultations are by appointment — message us and we will arrange a private viewing or a video call.</div>
            </div>
          </div>
          <div className="card p-8 md:p-10">
            <h2 className="font-serif text-2xl mb-6">Write to us</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
