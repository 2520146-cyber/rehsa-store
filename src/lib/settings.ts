/* Typed access to the Setting table — every business value is database-driven. */
import prisma from "@/lib/db";

export type StoreSettings = {
  brandName: string;
  tagline: string;
  currency: string;
  currencySymbol: string;
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  addressLine: string;
  social: { instagram: string; facebook: string; tiktok: string; pinterest: string };
  seoTitle: string;
  seoDescription: string;
  codEnabled: boolean;
  easypaisaEnabled: boolean;
  freeShipThreshold: number;
  advanceDiscountPct: number;
  announcement: string;
  announcementLink: string;
  announcementEnabled: boolean;
  maintenanceMode: boolean;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  brandName: "REHSA",
  tagline: "Fine Jewellery, Tomorrow",
  currency: "PKR",
  currencySymbol: "Rs",
  contactPhone: "+92 300 0000000",
  whatsappNumber: "923000000000",
  contactEmail: "care@rehsa.com",
  addressLine: "REHSA Atelier, Gulberg III, Lahore, Pakistan",
  social: { instagram: "https://instagram.com/", facebook: "https://facebook.com/", tiktok: "https://tiktok.com/", pinterest: "https://pinterest.com/" },
  seoTitle: "REHSA — Fine Futuristic Jewellery",
  seoDescription: "REHSA crafts futuristic fine jewellery in champagne gold and blush rose — rings, necklaces, earrings and bridal sets with complimentary insured delivery across Pakistan.",
  codEnabled: true,
  easypaisaEnabled: true,
  freeShipThreshold: 15000,
  advanceDiscountPct: 10,
  announcement: "Complimentary insured delivery on all orders — the Winter edit is live",
  announcementLink: "/shop",
  announcementEnabled: true,
  maintenanceMode: false,
};

const CACHE: { data: StoreSettings | null; at: number } = { data: null, at: 0 };
const TTL = 2000; // ms — short cache so CMS changes appear quickly

export async function getSettings(force = false): Promise<StoreSettings> {
  if (!force && CACHE.data && Date.now() - CACHE.at < TTL) return CACHE.data;
  const rows = await prisma.setting.findMany();
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    try {
      merged[r.key] = JSON.parse(r.value);
    } catch {
      merged[r.key] = r.value;
    }
  }
  CACHE.data = merged as unknown as StoreSettings;
  CACHE.at = Date.now();
  return CACHE.data;
}

export async function saveSettings(patch: Partial<StoreSettings>): Promise<void> {
  const ops = Object.entries(patch).map(([key, value]) =>
    prisma.setting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    })
  );
  await prisma.$transaction(ops);
  CACHE.data = null;
}

export function invalidateSettings() {
  CACHE.data = null;
}
