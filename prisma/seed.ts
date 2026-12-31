/* REHSA seed: catalogue, CMS content, settings, coupons, zones, admins.
   Run: npm run db:setup  (push + seed)  |  npm run db:reset  (wipe + seed) */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// image pool from the earlier-sourced campaign manifest (all replaceable via Media Library)
const IM: Record<string, string[]> = {
  "atelier": [
    "/uploads/cdn-f09b20fc8924.jpg",
    "/uploads/cdn-db49dacabf59.jpg",
    "/uploads/cdn-151155f14596.jpg",
    "/uploads/cdn-e4a71958430f.jpg",
    "/uploads/cdn-3642ebea1d11.jpg"
  ],
  "bracelets": [
    "/uploads/cdn-ed810dd0a282.jpg",
    "/uploads/cdn-569f8c836c9d.jpg",
    "/uploads/cdn-e705281b8dc7.png",
    "/uploads/cdn-aa825394ea36.jpg",
    "/uploads/cdn-18e66354449e.jpg",
    "/uploads/cdn-bb770b684de0.jpg"
  ],
  "bridal": [
    "/uploads/cdn-0aef0e8c27b6.jpg",
    "/uploads/cdn-4b5aee4e2d8e.jpg",
    "/uploads/cdn-b2abbfac4107.jpg",
    "/uploads/cdn-ea20557979f5.jpg",
    "/uploads/cdn-03f0373a0808.jpg",
    "/uploads/cdn-80cb4a3be470.jpg"
  ],
  "choker": [
    "/uploads/cdn-ca46c8d84ab3.jpg",
    "/uploads/cdn-2d5d2bcc1935.jpeg",
    "/uploads/cdn-a339b938067a.jpg",
    "/uploads/cdn-476b4ed34a00.jpg"
  ],
  "diamond_macro": [
    "/uploads/cdn-bfa72f8f5b9b.jpg",
    "/uploads/cdn-a3a14d94c842.jpg",
    "/uploads/cdn-72268c99f8c4.jpg",
    "/uploads/cdn-b9857610e42c.jpg",
    "/uploads/cdn-8a2f6fd1d24e.jpg"
  ],
  "earrings": [
    "/uploads/cdn-9d7dcd943baf.jpg",
    "/uploads/cdn-7490f77805bf.jpg",
    "/uploads/cdn-d71adc9999a6.jpg",
    "/uploads/cdn-fb9922bd7ec5.png",
    "/uploads/cdn-e6306a6428cf.jpg",
    "/uploads/cdn-f8cbe4283a4c.webp"
  ],
  "editorial_model": [
    "/uploads/cdn-380d5233357c.png",
    "/uploads/cdn-c4ad1a31e109.png",
    "/uploads/cdn-762b11f3757a.jpg",
    "/uploads/cdn-599e06964e06.jpg"
  ],
  "flatlay": [
    "/uploads/cdn-3562c38448a9.jpeg",
    "/uploads/cdn-59591b429175.jpeg",
    "/uploads/cdn-318447ba12c1.png",
    "/uploads/cdn-332cd377bec6.png"
  ],
  "hands": [
    "/uploads/cdn-98a73d802162.jpeg",
    "/uploads/cdn-5a120a7996da.png",
    "/uploads/cdn-6171a1b0b7f2.jpg",
    "/uploads/cdn-330f8e5e3758.jpg"
  ],
  "hero_campaign": [
    "/uploads/cdn-a8aee68a74f5.jpg",
    "/uploads/cdn-d09b356ea053.jpg",
    "/uploads/cdn-ed37c53f2c41.png",
    "/uploads/cdn-3d7325d26bb3.jpg",
    "/uploads/cdn-6e837956f65e.jpg",
    "/uploads/cdn-f0eece44d7af.jpg"
  ],
  "minimal_marble": [
    "/uploads/cdn-617aba94c71c.jpg",
    "/uploads/cdn-deb16cefa7c1.jpg",
    "/uploads/cdn-6ba84a3204d1.jpg",
    "/uploads/cdn-717d75b41d46.jpg"
  ],
  "model_gold_set": [
    "/uploads/cdn-9ec599a2c63c.jpg",
    "/uploads/cdn-4f68afa26c47.jpg",
    "/uploads/cdn-fe05b2de5d58.jpg",
    "/uploads/cdn-51f8321914ec.webp"
  ],
  "necklaces": [
    "/uploads/cdn-21d5c9d135dc.jpg",
    "/uploads/cdn-ffb5d023a4bb.jpg",
    "/uploads/cdn-c79246fbcae3.jpg",
    "/uploads/cdn-ee4f5b3f79c6.jpg",
    "/uploads/cdn-24994708e820.webp"
  ],
  "pearls": [
    "/uploads/cdn-6330385d07bf.jpg",
    "/uploads/cdn-ab48e1650eac.jpg",
    "/uploads/cdn-14d37b8e6153.jpg",
    "/uploads/cdn-61655bac514e.png"
  ],
  "rings": [
    "/uploads/cdn-7d22e6dd29df.jpg",
    "/uploads/cdn-632cb3e103fa.webp",
    "/uploads/cdn-a6317549cd9d.jpg",
    "/uploads/cdn-3f2d1cb82c80.jpg",
    "/uploads/cdn-d8e5671773d3.jpg",
    "/uploads/cdn-4bddc46db749.jpg",
    "/uploads/cdn-053cec34c5ab.jpg",
    "/uploads/cdn-3185f348cb63.png"
  ],
  "statement": [
    "/uploads/cdn-6197548565c7.jpg",
    "/uploads/cdn-8807ae26665b.jpg",
    "/uploads/cdn-c51bb0867555.png"
  ]
};

const img = (k: string, i: number) => (IM[k] ?? [])[i % (IM[k]?.length || 1)] ?? "";

async function main() {
  console.log("Seeding REHSA…");

  /* ---------- settings ---------- */
  const settings: Record<string, unknown> = {
    brandName: "REHSA", tagline: "Fine Jewellery, Tomorrow",
    currency: "PKR", currencySymbol: "Rs",
    contactPhone: "+92 300 0000000", whatsappNumber: "923000000000",
    contactEmail: "care@rehsa.com", addressLine: "REHSA Atelier, Gulberg III, Lahore, Pakistan",
    social: { instagram: "https://instagram.com/", facebook: "https://facebook.com/", tiktok: "https://tiktok.com/", pinterest: "https://pinterest.com/" },
    seoTitle: "REHSA — Fine Futuristic Jewellery",
    seoDescription: "REHSA crafts futuristic fine jewellery in champagne gold and blush rose — rings, necklaces, earrings and bridal sets with complimentary insured delivery across Pakistan.",
    codEnabled: true, easypaisaEnabled: true,
    freeShipThreshold: 15000, advanceDiscountPct: 10,
    defaultShipFee: 250,
    announcement: "Complimentary insured delivery on all orders — the Winter edit is live",
    announcementLink: "/shop", announcementEnabled: true, maintenanceMode: false,
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, create: { key, value: JSON.stringify(value) }, update: { value: JSON.stringify(value) } });
  }

  /* ---------- admins ---------- */
  const ownerHash = await bcrypt.hash("rehsa2026", 10);
  const staffHash = await bcrypt.hash("atelier2026", 10);
  await prisma.admin.upsert({ where: { username: "owner" }, create: { username: "owner", name: "Ayesha R. (Owner)", role: "owner", passwordHash: ownerHash }, update: { passwordHash: ownerHash } });
  await prisma.admin.upsert({ where: { username: "staff" }, create: { username: "staff", name: "Atelier Staff", role: "staff", passwordHash: staffHash }, update: {} });

  /* ---------- shipping zones ---------- */
  const zones = [
    { city: "Lahore", fee: 150, codAvailable: true, days: "1–2 days", sortOrder: 1 },
    { city: "Karachi", fee: 250, codAvailable: true, days: "2–3 days", sortOrder: 2 },
    { city: "Islamabad", fee: 200, codAvailable: true, days: "1–2 days", sortOrder: 3 },
    { city: "Rawalpindi", fee: 200, codAvailable: true, days: "1–2 days", sortOrder: 4 },
    { city: "Faisalabad", fee: 200, codAvailable: true, days: "2–3 days", sortOrder: 5 },
    { city: "Multan", fee: 250, codAvailable: true, days: "2–3 days", sortOrder: 6 },
    { city: "Peshawar", fee: 250, codAvailable: true, days: "2–3 days", sortOrder: 7 },
    { city: "Quetta", fee: 300, codAvailable: false, days: "3–4 days", sortOrder: 8 },
    { city: "Other Cities", fee: 300, codAvailable: true, days: "3–5 days", sortOrder: 9 },
  ];
  for (const z of zones) {
    await prisma.shippingZone.upsert({ where: { city: z.city }, create: z, update: z });
  }

  /* ---------- coupons ---------- */
  const coupons = [
    { code: "REHSA10", type: "percent", value: 10, minOrder: 5000, expires: new Date("2027-06-30"), usageLimit: 500, active: true, desc: "10% off orders above Rs 5,000" },
    { code: "WELCOME500", type: "fixed", value: 500, minOrder: 3000, expires: new Date("2027-12-31"), usageLimit: 1000, active: true, desc: "Rs 500 off your first order" },
    { code: "BRIDAL15", type: "percent", value: 15, minOrder: 50000, expires: new Date("2027-03-31"), usageLimit: 100, active: true, desc: "15% off bridal orders above Rs 50,000" },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({ where: { code: c.code }, create: { ...c, used: 0 }, update: {} });
  }

  /* ---------- categories & collections ---------- */
  const cats = [
    { key: "rings", name: "Rings", image: img("rings", 4) },
    { key: "necklaces", name: "Necklaces", image: img("necklaces", 3) },
    { key: "earrings", name: "Earrings", image: img("earrings", 3) },
    { key: "bracelets", name: "Bracelets", image: img("bracelets", 0) },
    { key: "bridal", name: "Bridal Sets", image: img("bridal", 4) },
  ];
  const catIds: Record<string, string> = {};
  for (const c of cats) {
    const row = await prisma.category.upsert({ where: { key: c.key }, create: c, update: c });
    catIds[c.key] = row.id;
  }

  const cols = [
    { key: "solstice", name: "Solstice", desc: "Sculptural rings and bands with futuristic geometry.", image: img("rings", 3), featured: true },
    { key: "lumiere", name: "Lumière", desc: "Chain and pendant necklaces engineered to catch light.", image: img("necklaces", 1), featured: true },
    { key: "eclat", name: "Éclat", desc: "Bridal sets and occasion jewellery, made to heirloom standard.", image: img("bridal", 2), featured: true },
    { key: "perle", name: "Perle", desc: "Baroque pearls in champagne gold settings.", image: img("pearls", 1), featured: false },
    { key: "aurora", name: "Aurora", desc: "Earrings from weightless studs to sculptural drops.", image: img("earrings", 1), featured: false },
  ];
  const colIds: Record<string, string> = {};
  for (const c of cols) {
    const row = await prisma.collection.upsert({ where: { key: c.key }, create: c, update: c });
    colIds[c.key] = row.id;
  }

  /* ---------- products ---------- */
  type P = {
    sku: string; name: string; slug: string; cat: string; col: string; short: string; desc: string;
    price: number; salePrice: number | null; stock: number; featured: boolean; bestseller: boolean; isNew: boolean;
    images: string[]; sizes: string[]; colors: { name: string; hex: string }[]; materials: string[]; tags: string[];
    seoTitle: string; seoDesc: string;
  };
  const products: P[] = [
    { sku: "RH-RG-001", name: "Solstice Orbit Ring", slug: "solstice-orbit-ring", cat: "rings", col: "solstice",
      short: "A signet reimagined — a floating champagne-gold orbit around a polished dome.",
      desc: "The Orbit Ring began as a light study: how thin can gold be drawn before it reads as a drawn line rather than metal? Cast in 18k champagne gold vermeil over recycled sterling silver, its open orbit floats a 6mm domed cabochon that moves fractionally with the wearer. The band is weighted toward the palm so the sculptural face always sits upright.",
      price: 14500, salePrice: 11900, stock: 14, featured: true, bestseller: true, isNew: false,
      images: [img("rings", 0), img("rings", 2), img("diamond_macro", 1)], sizes: ["6", "7", "8", "9"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["futuristic", "minimal", "signet"],
      seoTitle: "Solstice Orbit Ring — REHSA", seoDesc: "Sculptural champagne gold orbit ring with floating dome. Hand-finished in Lahore." },
    { sku: "RH-RG-002", name: "Meridian Signet", slug: "meridian-signet", cat: "rings", col: "solstice",
      short: "Architectural signet with brushed face and polished bevel.",
      desc: "A signet for people who never wore signets. The Meridian flattens the classic dome into an architectural plate, brushed to a soft matte that resists fingerprints, then bevelled by hand until the edges catch light. Interior is rounded for all-day wear; engrave the inner face with up to 20 characters at checkout notes.",
      price: 12800, salePrice: null, stock: 9, featured: false, bestseller: false, isNew: true,
      images: [img("rings", 5), img("rings", 6)], sizes: ["7", "8", "9", "10", "11"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["minimal", "engraveable"],
      seoTitle: "Meridian Signet — REHSA", seoDesc: "Architectural matte champagne gold signet ring with hand-bevelled edges." },
    { sku: "RH-RG-003", name: "Nova Cluster Ring", slug: "nova-cluster-ring", cat: "rings", col: "solstice",
      short: "Three graduated stones float on an almost invisible gallery.",
      desc: "The Nova sets a 0.25ct moissanite between two champagne sapphires on a tension gallery so fine the stones appear to hover. Every claw is set under a microscope and finished at 10x magnification. The band tapers from 2.4mm at the back to 1.1mm at the shoulder, so the cluster reads as a single point of light.",
      price: 24500, salePrice: 20900, stock: 6, featured: true, bestseller: true, isNew: false,
      images: [img("diamond_macro", 0), img("rings", 1), img("diamond_macro", 3)], sizes: ["6", "7", "8"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Deep Gold", hex: "#A98A57" }],
      materials: ["18k Gold Vermeil", "Moissanite", "Champagne Sapphire"], tags: ["futuristic", "stone"],
      seoTitle: "Nova Cluster Ring — REHSA", seoDesc: "Floating moissanite and sapphire cluster ring in champagne gold." },
    { sku: "RH-RG-004", name: "Halo Band", slug: "halo-band", cat: "rings", col: "solstice",
      short: "A full-finger band of interlocked satin halos.",
      desc: "Five interlocking halos form a band that reads as a single sculpted ribbon. Satin-finished inside each curve, mirror-polished along the outer edge, the Halo Band is a statement that never shouts. Stacks beautifully against the Orbit or Meridian.",
      price: 9800, salePrice: null, stock: 0, featured: false, bestseller: false, isNew: false,
      images: [img("rings", 7), img("rings", 4)], sizes: ["6", "7", "8", "9"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil"], tags: ["stackable", "minimal"],
      seoTitle: "Halo Band — REHSA", seoDesc: "Interlocked satin halo band in champagne gold vermeil." },
    { sku: "RH-NK-001", name: "Lumière Drop Pendant", slug: "lumiere-drop-pendant", cat: "necklaces", col: "lumiere",
      short: "A single teardrop of light on a whisper-fine cable chain.",
      desc: "The Lumière Drop is distilled to one gesture: a 12mm teardrop, mirror-polished until it holds the room, on a 1mm cable chain with an adjustable slider from 40 to 45cm. Weighted so the drop always faces forward. Layer it or let it speak alone.",
      price: 11200, salePrice: 9400, stock: 22, featured: true, bestseller: true, isNew: false,
      images: [img("necklaces", 0), img("necklaces", 4)], sizes: ["40–45cm", "45–50cm"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["minimal", "layering"],
      seoTitle: "Lumière Drop Pendant — REHSA", seoDesc: "Adjustable champagne gold teardrop pendant on a fine cable chain." },
    { sku: "RH-NK-002", name: "Arc Pendant", slug: "arc-pendant", cat: "necklaces", col: "lumiere",
      short: "A clean swept arc of gold — the future of the pendant.",
      desc: "Drawn in a single stroke and cast exactly so, the Arc Pendant is 42mm of uninterrupted champagne gold sweeping off a fine anchor chain. The negative space is the design: it frames the collarbone instead of covering it.",
      price: 13900, salePrice: null, stock: 11, featured: false, bestseller: false, isNew: true,
      images: [img("necklaces", 1), img("minimal_marble", 0)], sizes: ["45cm", "50cm"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }],
      materials: ["18k Gold Vermeil"], tags: ["futuristic", "minimal"],
      seoTitle: "Arc Pendant — REHSA", seoDesc: "Single-stroke sculptural gold arc pendant." },
    { sku: "RH-NK-003", name: "Perle Strand", slug: "perle-strand", cat: "necklaces", col: "perle",
      short: "Baroque freshwater pearls, each unique, on gold thread.",
      desc: "No two Perle Strands are identical. We grade baroque freshwater pearls by lustre and shape, then string them on jeweller's silk with a champagne gold clasp shaped like our orbit motif. Because baroque pearls form without a mould, your strand is genuinely yours — the one photographed is representative.",
      price: 16800, salePrice: null, stock: 8, featured: false, bestseller: true, isNew: false,
      images: [img("pearls", 0), img("pearls", 2)], sizes: ["42cm", "48cm"],
      colors: [{ name: "Gold / Natural Pearl", hex: "#D6BC8A" }],
      materials: ["Baroque Freshwater Pearl", "18k Gold Vermeil Clasp"], tags: ["pearl", "one-of-a-kind"],
      seoTitle: "Perle Strand — REHSA", seoDesc: "One-of-a-kind baroque pearl strand with champagne gold orbit clasp." },
    { sku: "RH-NK-004", name: "Choker Étoile", slug: "choker-etoile", cat: "necklaces", col: "lumiere",
      short: "A sculpted choker that sits like drawn light at the throat.",
      desc: "The Étoile is built from a continuous cast tube, 3.2mm in section, hand-formed to sit high on the throat without pressure points. An internal silicone core keeps the curve true through years of wear. Hinged at the side and fastened with a concealed clasp — put it on and forget it is there.",
      price: 21500, salePrice: 18400, stock: 5, featured: true, bestseller: false, isNew: true,
      images: [img("choker", 0), img("choker", 1), img("model_gold_set", 0)], sizes: ["S (35cm)", "M (38cm)", "L (41cm)"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Silicone Core"], tags: ["futuristic", "statement"],
      seoTitle: "Choker Étoile — REHSA", seoDesc: "Sculpted champagne gold choker with concealed clasp." },
    { sku: "RH-ER-001", name: "Aurora Studs", slug: "aurora-studs", cat: "earrings", col: "aurora",
      short: "Everyday studs with a floating stone illusion.",
      desc: "The Aurora Studs set a 5mm champagne zircon on a notch gallery, so from speaking distance the stone appears to float on the ear. Hollow-backed for weightlessness — 0.9 grams per pair — with hypoallergenic posts. The earring you sleep in, forget, and get complimented on.",
      price: 7900, salePrice: 6500, stock: 34, featured: false, bestseller: true, isNew: false,
      images: [img("earrings", 0), img("earrings", 4)], sizes: ["One Size"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }, { name: "Deep Gold", hex: "#A98A57" }],
      materials: ["18k Gold Vermeil", "Champagne Zircon"], tags: ["everyday", "minimal", "stone"],
      seoTitle: "Aurora Studs — REHSA", seoDesc: "Weightless floating-stone champagne gold studs." },
    { sku: "RH-ER-002", name: "Cascade Drops", slug: "cascade-drops", cat: "earrings", col: "aurora",
      short: "Graduated drops that move like poured light.",
      desc: "Five graduated elements, each hinged independently, so a turn of the head sets the whole cascade in motion. At 78mm the Cascade Drops are our longest silhouette, yet the hollow-cast construction keeps them at 4.1 grams per earring. Secure lever-backs in recycled gold vermeil.",
      price: 15900, salePrice: null, stock: 7, featured: true, bestseller: false, isNew: false,
      images: [img("earrings", 1), img("earrings", 2)], sizes: ["One Size"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["statement", "movement"],
      seoTitle: "Cascade Drops — REHSA", seoDesc: "Articulated graduated drop earrings in champagne gold." },
    { sku: "RH-ER-003", name: "Perle Hoops", slug: "perle-hoops", cat: "earrings", col: "perle",
      short: "Ribbon hoops threaded with a single baroque pearl.",
      desc: "A 22mm ribbon hoop, oval in section so it reads as a brushed gold thread, threaded with one baroque pearl that slides as you move. The pearl is drilled lengthwise and knotted on jeweller's silk — if you ever want it re-strung or swapped, our atelier does it free, for life.",
      price: 9800, salePrice: 8300, stock: 16, featured: false, bestseller: true, isNew: true,
      images: [img("earrings", 3), img("pearls", 1)], sizes: ["18mm", "22mm", "28mm"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Baroque Freshwater Pearl"], tags: ["pearl", "everyday"],
      seoTitle: "Perle Hoops — REHSA", seoDesc: "Ribbon gold hoops threaded with sliding baroque pearl." },
    { sku: "RH-ER-004", name: "Étoile Ear Cuff", slug: "etoile-ear-cuff", cat: "earrings", col: "aurora",
      short: "A sculpted cuff — no piercing required.",
      desc: "The Étoile cuff spring-forms to the ear cartilage from a single cast ribbon, no piercing needed. Satin on the outer face, mirror-polished along the rim. Sold singly; wear it alone or stack above the Aurora Studs for the full constellation.",
      price: 5900, salePrice: null, stock: 25, featured: false, bestseller: false, isNew: true,
      images: [img("earrings", 5), img("minimal_marble", 1)], sizes: ["Left", "Right"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil"], tags: ["futuristic", "no-piercing", "stackable"],
      seoTitle: "Étoile Ear Cuff — REHSA", seoDesc: "No-piercing sculptural gold ear cuff." },
    { sku: "RH-BR-001", name: "Orbit Cuff", slug: "orbit-cuff", cat: "bracelets", col: "solstice",
      short: "An open cuff that reads as one continuous orbit.",
      desc: "The Orbit Cuff is cast as a single 5mm ribbon then opened by hand to slide the wrist and spring gently closed — no clasp, no fuss. The terminal ends are polished into soft domes that catch light from every angle. Adjusts approximately one size up or down.",
      price: 13500, salePrice: 11500, stock: 12, featured: true, bestseller: true, isNew: false,
      images: [img("bracelets", 0), img("bracelets", 3)], sizes: ["S", "M", "L"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["minimal", "futuristic"],
      seoTitle: "Orbit Cuff — REHSA", seoDesc: "Single-ribbon champagne gold open cuff." },
    { sku: "RH-BR-002", name: "Perle Chain Bracelet", slug: "perle-chain-bracelet", cat: "bracelets", col: "perle",
      short: "Baroque pearls and gold links, weighted to sit perfectly.",
      desc: "Alternating baroque pearls and hand-polished gold links, weight-balanced so the bracelet always settles pearls-up on the wrist. Fastens with our orbit clasp, individually serialised. Re-stringing is complimentary for life — pearls are meant to be worn for decades, not seasons.",
      price: 12400, salePrice: null, stock: 9, featured: false, bestseller: false, isNew: false,
      images: [img("bracelets", 1), img("pearls", 3)], sizes: ["16cm", "18cm"],
      colors: [{ name: "Gold / Natural Pearl", hex: "#D6BC8A" }],
      materials: ["Baroque Freshwater Pearl", "18k Gold Vermeil"], tags: ["pearl"],
      seoTitle: "Perle Chain Bracelet — REHSA", seoDesc: "Weight-balanced baroque pearl and gold link bracelet." },
    { sku: "RH-BR-003", name: "Serpent Bangle", slug: "serpent-bangle", cat: "bracelets", col: "solstice",
      short: "Hinged sculptural bangle with a concealed clasp.",
      desc: "A full sculptural bangle, 6mm in section, hinged where the design turns so it opens invisibly and closes with a satisfying click. The Serpent took eleven prototypes to balance — it is the piece our workshop is proudest of. Satin body, mirrored edge, serialised clasp.",
      price: 19800, salePrice: 16800, stock: 4, featured: false, bestseller: true, isNew: true,
      images: [img("bracelets", 2), img("bracelets", 4)], sizes: ["S", "M", "L"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Deep Gold", hex: "#A98A57" }],
      materials: ["18k Gold Vermeil", "Recycled 925 Silver"], tags: ["statement", "futuristic"],
      seoTitle: "Serpent Bangle — REHSA", seoDesc: "Hinged sculptural champagne gold bangle with concealed clasp." },
    { sku: "RH-BR-004", name: "Tennis Bracelet Lumière", slug: "tennis-bracelet-lumiere", cat: "bracelets", col: "lumiere",
      short: "A full circle of light — 34 stones, one line.",
      desc: "Thirty-four 3mm champagne zircons, each in a four-claw setting linked so finely the bracelet moves like silk. A double safety clasp keeps it on through everything. This is the piece brides borrow and never give back — we suggest ordering your own.",
      price: 28500, salePrice: null, stock: 3, featured: true, bestseller: false, isNew: false,
      images: [img("diamond_macro", 4), img("bracelets", 5)], sizes: ["16cm", "17.5cm", "19cm"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }],
      materials: ["18k Gold Vermeil", "Champagne Zircon"], tags: ["stone", "bridal", "statement"],
      seoTitle: "Tennis Bracelet Lumière — REHSA", seoDesc: "34-stone champagne zircon tennis bracelet." },
    { sku: "RH-BD-001", name: "Éclat Bridal Set", slug: "eclat-bridal-set", cat: "bridal", col: "eclat",
      short: "The complete bridal composition — necklace, earrings, ring, jhoomar.",
      desc: "Our masterwork. The Éclat set pairs a sculpted collar with articulated drops, weightless jhoomar, and a matching statement ring — every element on its own adjustable system so your stylist can tune the whole composition to your outfit and dupatta. Hand-made to order over six to eight weeks; stone upgrades (moissanite or mined diamonds) quoted individually.",
      price: 185000, salePrice: 158000, stock: 2, featured: true, bestseller: false, isNew: false,
      images: [img("bridal", 0), img("bridal", 1), img("model_gold_set", 2), img("bridal", 3)], sizes: ["Made to Measure"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }, { name: "Deep Gold", hex: "#A98A57" }],
      materials: ["18k Gold Vermeil", "Champagne Zircon", "Freshwater Pearl"], tags: ["bridal", "statement", "made-to-order"],
      seoTitle: "Éclat Bridal Set — REHSA", seoDesc: "Complete made-to-order sculptural bridal set." },
    { sku: "RH-BD-002", name: "Mehndi Chandbali", slug: "mehndi-chandbali", cat: "bridal", col: "eclat",
      short: "Modern chandbali — crescents and pearl fringe.",
      desc: "The classic chandbali, redrawn. Slimmer crescents, finer fringe, each pearl on its own link so the fringe moves like rain. Designed for the mehndi but worn far beyond it — this is the single most requested piece from our editorial shoots.",
      price: 42000, salePrice: 36000, stock: 6, featured: false, bestseller: true, isNew: false,
      images: [img("bridal", 2), img("bridal", 5)], sizes: ["One Size"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil", "Freshwater Pearl"], tags: ["bridal", "statement"],
      seoTitle: "Mehndi Chandbali — REHSA", seoDesc: "Modern slim chandbali with pearl fringe." },
    { sku: "RH-BD-003", name: "Haathphool Aurora", slug: "haathphool-aurora", cat: "bridal", col: "eclat",
      short: "Hand chain and ring in one sculpted gesture.",
      desc: "The haathphool, engineered: a fine double chain runs from a sculpted ring to an adjustable cuff at the wrist, tension-balanced so it never snags. Worn on its own it is modern; layered with the Orbit Cuff it is editorial. Both terminals detach — wear it as a ring and bracelet separately.",
      price: 16800, salePrice: null, stock: 7, featured: false, bestseller: false, isNew: true,
      images: [img("hands", 0), img("hands", 1), img("hands", 3)], sizes: ["Ring 6 / Cuff S", "Ring 7 / Cuff M", "Ring 8 / Cuff L"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }, { name: "Rose Gold", hex: "#C49A8B" }],
      materials: ["18k Gold Vermeil"], tags: ["bridal", "futuristic", "convertible"],
      seoTitle: "Haathphool Aurora — REHSA", seoDesc: "Convertible hand chain and ring in champagne gold." },
    { sku: "RH-BD-004", name: "Matha Patti Étoile", slug: "matha-patti-etoile", cat: "bridal", col: "eclat",
      short: "A forehead piece drawn in a single line.",
      desc: "One continuous line of gold that follows the hairline, resolving into a floating centre stone. The Étoile matha patti adjusts at both temples and reverses to plain gold — two looks in one. Includes a hair-pin kit and a stylist video-call before your event.",
      price: 36500, salePrice: 31000, stock: 4, featured: false, bestseller: false, isNew: false,
      images: [img("model_gold_set", 0), img("bridal", 4)], sizes: ["Adjustable"],
      colors: [{ name: "Champagne Gold", hex: "#C5A46D" }],
      materials: ["18k Gold Vermeil", "Champagne Zircon"], tags: ["bridal", "statement", "futuristic"],
      seoTitle: "Matha Patti Étoile — REHSA", seoDesc: "Single-line adjustable matha patti with floating stone." },
  ];

  for (const p of products) {
    const data = {
      sku: p.sku, name: p.name, slug: p.slug, short: p.short, description: p.desc,
      price: p.price, salePrice: p.salePrice, stock: p.stock,
      categoryId: catIds[p.cat], collectionId: colIds[p.col],
      images: JSON.stringify(p.images), videoUrl: null,
      variants: JSON.stringify({ sizes: p.sizes, colors: p.colors }),
      materials: JSON.stringify(p.materials), tags: JSON.stringify(p.tags),
      featured: p.featured, bestseller: p.bestseller, isNew: p.isNew, published: true,
      seoTitle: p.seoTitle, seoDesc: p.seoDesc,
    };
    await prisma.product.upsert({ where: { sku: p.sku }, create: data, update: data });
  }

  /* ---------- media library ---------- */
  const mediaCount = await prisma.media.count();
  if (mediaCount === 0) {
    for (const [group, urls] of Object.entries(IM)) {
      for (const url of urls) {
        await prisma.media.create({ data: { url, alt: group.replace(/_/g, " "), group, local: false } });
      }
    }
  }

  /* ---------- homepage sections ---------- */
  const sections: { key: string; label: string; order: number; visible: boolean; data: Record<string, unknown> }[] = [
    { key: "hero", label: "Homepage Hero", order: 1, visible: true, data: {
      eyebrow: "The Lumière Collection — Winter 2026",
      titleLine1: "Jewellery from", titleLine2: "a future worth wearing",
      sub: "Sculptural fine jewellery cast in champagne gold and blush rose — engineered in Lahore, finished by hand, made to be lived in.",
      ctaText: "Shop the Collection", ctaLink: "/shop", cta2Text: "Our Story", cta2Link: "/about",
      image: img("hero_campaign", 0), video: "",
      meta: [{ b: "18k", s: "Gold Vermeil" }, { b: "72 hr", s: "Insured Delivery" }, { b: "200+", s: "Designs Crafted" }],
    } },
    { key: "marquee", label: "Trust Marquee", order: 2, visible: true, data: { items: "Bespoke Atelier · Certified Stones · Lifetime Polishing · Insured Delivery · Hand-Finished in Pakistan · 7-Day Returns" } },
    { key: "collections", label: "Featured Collections", order: 3, visible: true, data: { eyebrow: "Curated Worlds", title: "Featured Collections" } },
    { key: "bestsellers", label: "Best Sellers", order: 4, visible: true, data: { eyebrow: "Most Coveted", title: "Best Sellers", limit: 4 } },
    { key: "editorial", label: "Editorial Showcase", order: 5, visible: true, data: {
      eyebrow: "The Editorial", title: "Geometry, softened.",
      body: "REHSA pieces begin as digital sculptures — light studies rendered in three dimensions before a single gram of gold is cast. The result is jewellery with the precision of the future and the warmth of an heirloom: liquid lines, floating stones, weightless gold.",
      points: ["Digital-first sculpting, hand finishing", "Floating stone settings engineered in-house", "Champagne gold developed for REHSA alone"],
      image: img("editorial_model", 0), linkText: "Explore the Series", link: "/shop?tag=futuristic",
    } },
    { key: "newarrivals", label: "New Arrivals", order: 6, visible: true, data: { eyebrow: "Just Landed", title: "New Arrivals", limit: 4 } },
    { key: "floatshow", label: "Floating Composition", order: 7, visible: true, data: {
      eyebrow: "Object Study N°7", title: "The Perle Set",
      body: "Freshwater baroque pearls suspended in champagne gold. Each composition is unique.",
      img1: img("pearls", 0), img2: img("diamond_macro", 2), img3: img("hands", 0),
      link: "/shop?tag=pearl", linkText: "Shop Pearls",
    } },
    { key: "story", label: "Brand Story", order: 8, visible: true, data: {
      eyebrow: "The House", title: "A house built on light.",
      body: "REHSA was founded in 2021 by a third-generation jeweller and a computational designer — one who understands gold, one who understands light. Together they built an atelier where traditional Pakistani craft meets digital sculpture: every piece is modelled, simulated and only then made.",
      body2: "Today our Lahore workshop ships to more than forty cities, and our bridal sets are worn at weddings from Karachi to Toronto.",
      sig: "— Ayesha & Daniyal, Founders",
      img1: img("atelier", 0), img2: img("atelier", 1),
    } },
    { key: "promo", label: "Promotional Banner", order: 9, visible: true, data: {
      eyebrow: "Limited Time", title: "The Advance-Pay Advantage",
      body: "Pay in advance via Easypaisa and save on every order — instantly applied at checkout.",
      ctaText: "Start Saving", ctaLink: "/shop", image: img("statement", 0),
    } },
    { key: "testimonials", label: "Testimonials", order: 10, visible: true, data: { eyebrow: "Word of Mouth", title: "Worn & Loved" } },
    { key: "insta", label: "Social Gallery", order: 11, visible: true, data: {
      eyebrow: "@rehsa.jewellery", title: "On the Feed",
      images: [img("choker", 0), img("model_gold_set", 1), img("diamond_macro", 0), img("editorial_model", 2), img("necklaces", 2), img("hands", 2)],
    } },
    { key: "newsletter", label: "Newsletter", order: 12, visible: true, data: {
      eyebrow: "The Inner Circle", title: "First looks, private sales.",
      body: "Join the REHSA list for early access to limited editions and atelier events.",
    } },
  ];
  for (const s of sections) {
    await prisma.section.upsert({ where: { key: s.key }, create: { ...s, data: JSON.stringify(s.data) }, update: { ...s, data: JSON.stringify(s.data), label: s.label } });
  }

  /* ---------- pages, FAQ, testimonials, checkout CMS ---------- */
  const pages: { key: string; data: Record<string, unknown> }[] = [
    { key: "about", data: { heroImage: img("atelier", 2), stat1: ["2021", "Founded in Lahore"], stat2: ["40+", "Cities delivered"], stat3: ["11", "Master craftspeople"], stat4: ["200+", "Designs released"] } },
    { key: "contact", data: { title: "Contact the Atelier" } },
    { key: "faq", data: {} },
    { key: "shipping", data: { title: "Shipping & Delivery", body: "Orders are hand-packed at the Lahore atelier within 24 hours on working days and dispatched with insured, trackable couriers.\n\nDelivery estimates: Lahore & Islamabad 1–2 working days; Karachi and major cities 2–3 days; remaining areas 3–5 days.\n\nDelivery is complimentary above Rs 15,000. Below that, city-based charges apply, shown live at checkout before you pay.\n\nEvery parcel requires the recipient's CNIC or a password at handover. If a parcel arrives damaged, refuse it at the door — we dispatch a replacement the same day." } },
    { key: "returns", data: { title: "Returns & Exchanges", body: "You may return any unworn piece within 7 days of delivery for a full refund, or exchange it for store credit worth 110% of the purchase price.\n\nBridal commissions, engraved and personalised pieces are final sale — but they remain covered by our lifetime service: free polishing, re-plating, re-stringing and resizing.\n\nTo start a return, open your order in Account → Orders, or message the atelier on WhatsApp with your order number. Refunds are issued to your original payment method within 5 working days of receiving the piece; COD orders are refunded via bank transfer or Easypaisa." } },
    { key: "privacy", data: { title: "Privacy Policy", body: "We collect only what checkout and delivery require: your name, contact details, delivery address and order history. Payment receipts you upload are visible only to authorised atelier staff and never shared.\n\nWe never sell customer data. Marketing emails are opt-in only, and every message carries an unsubscribe link.\n\nYou may request a copy or deletion of your data at any time by writing to care@rehsa.com — we respond within 72 hours." } },
    { key: "terms", data: { title: "Terms & Conditions", body: "By placing an order you agree to these terms.\n\nPrices are in Pakistani Rupees and include all applicable taxes. We reserve the right to cancel orders where payment cannot be verified, stock is unavailable, or delivery details appear incorrect — always with a full refund.\n\nEasypaisa advance payments are verified manually by the atelier; an order moves to Confirmed only after verification. Cash on Delivery orders require CNIC or a password at handover.\n\nAll designs, imagery and text on this site are the property of REHSA and may not be reproduced without permission. Lifetime service covers polishing, re-plating, re-stringing and standard resizing for the original owner." } },
    { key: "checkout", data: {
      heading: "Secure Checkout", sub: "Insured delivery · Verified payments · Order tracked from atelier to door",
      custHeading: "Delivery Details", custNote: "We deliver to all major cities and towns across Pakistan.",
      promoBox: "Pay via Easypaisa in advance and save instantly at checkout — no codes needed.",
      codLabel: "Cash on Delivery", codDesc: "Pay in cash when your parcel arrives. Default and most popular.",
      epLabel: "Easypaisa Advance Payment", epDesc: "Transfer the discounted total in advance — save on every order.",
      epHeading: "Easypaisa Payment Details",
      epStep1: "Open your Easypaisa app or visit any Easypaisa retailer and send the exact amount below to:",
      epStep2: "Upload a screenshot or photo of your payment receipt and enter the transaction ID / reference number.",
      epStep3: "Our team verifies your payment (usually within a few hours, 9am–9pm). Your order ships the moment it is verified.",
      epConfirmNote: "I confirm I have sent the payment via Easypaisa and the details above are correct.",
      epAssist: "Need help with payment?", epWhats: "WhatsApp us",
      epDiscountLabel: "Easypaisa Advance Discount",
      epNumber: "0345-0000000", epName: "REHSA Jewellery",
      epInstructions: "Send the exact payable amount, then upload the receipt screenshot below.",
      epRequireTid: true, epRequireProof: true,
      notesPlaceholder: "Floor, landmark, or anything our rider should know…",
      thanksTitle: "Thank you — your order is in.", thanksSub: "A confirmation has been recorded. Keep your order number for tracking.",
    } },
  ];
  for (const p of pages) {
    await prisma.page.upsert({ where: { key: p.key }, create: { key: p.key, data: JSON.stringify(p.data) }, update: { data: JSON.stringify(p.data) } });
  }

  const faqs = [
    { q: "Are REHSA pieces real gold?", a: "Every REHSA piece is cast in recycled 925 sterling silver and finished with a thick 18k gold vermeil (2.5 microns — above industry standard), or in solid gold for bridal commissions. Materials are listed on each product page and on your certificate of authenticity, which arrives with every order.", order: 1 },
    { q: "How long does delivery take?", a: "Lahore and Islamabad: 1–2 working days. Karachi and other major cities: 2–3 days. Remaining areas: 3–5 days. Every parcel is insured for its full value and requires your CNIC or a password at handover.", order: 2 },
    { q: "What is the Easypaisa advance discount?", a: "Choose Easypaisa at checkout and a discount is applied to your order instantly — currently 10%, configurable from our side at any time. Send the discounted total via the Easypaisa app or a retailer, upload the receipt, and we verify within a few hours (9am–9pm).", order: 3 },
    { q: "Can I return or exchange a piece?", a: "Yes — 7 days from delivery, unworn and in original packaging, for a full refund or exchange. Bridal commissions and engraved pieces are final sale, but we will always repair or adjust them; polishing and re-plating are complimentary for life.", order: 4 },
    { q: "Do you make custom and bridal sets?", a: "Our atelier builds made-to-order bridal sets in 6–8 weeks, with a stylist consultation included, and one-off commissions on request. Start any conversation on WhatsApp or at the atelier — quotes are free.", order: 5 },
    { q: "How do I care for vermeil jewellery?", a: "Keep pieces away from perfume and chlorine, store them in the pouch provided, and polish with the cloth included in your box. When the gold eventually mellows (years, with daily wear), send it back — re-plating is free, forever.", order: 6 },
  ];
  for (const f of faqs) {
    const existing = await prisma.faq.findFirst({ where: { q: f.q } });
    if (!existing) await prisma.faq.create({ data: f });
  }

  const testimonials = [
    { text: "The Perle set stopped my entire reception. Three guests asked if it was vintage European — it was made for me in eleven days.", who: "Mahnoor S. — Lahore", stars: 5, order: 1 },
    { text: "I have bought from the big heritage houses. REHSA finishing is genuinely at that level, at a third of the price, with warmer service.", who: "Faisal K. — Karachi", stars: 5, order: 2 },
    { text: "Ordered on Monday, insured delivery Wednesday, and the ring box itself feels like a gift. The advance-pay discount is real money saved.", who: "Aiza R. — Islamabad", stars: 5, order: 3 },
  ];
  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { who: t.who } });
    if (!existing) await prisma.testimonial.create({ data: t });
  }

  console.log("Seed complete: 20 products, 5 collections, 5 categories, 9 zones, 3 coupons, 12 sections, admins (owner/rehsa2026, staff/atelier2026).");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
