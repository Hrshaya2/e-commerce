import { prisma } from './prisma';
import { hashPassword } from './admin-auth';

export interface StoreSettingsRecord {
  id: string;
  // Brand & Identity
  storeName: string;
  tagline: string;
  logoUrl: string;
  footerBio: string;
  copyrightText: string;

  // Contact, Phones, Address & Hours
  phone: string;
  secondaryPhone: string;
  whatsapp: string;
  whatsappGreeting: string;
  showFloatingWhatsapp: boolean;
  email: string;
  address: string;
  shortAddress: string;
  openingHours: string;
  googleMapsUrl: string;

  // Header Strip & Social Media
  announcementText: string;
  deliveryPromiseText: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;

  // Shipping & Payment Rules
  freeShippingThreshold: number;
  codFee: number;
  colomboShippingFee: number;
  outstationShippingFee: number;
  bankDetails: string;
  kokoEnabled: boolean;
  mintpayEnabled: boolean;
  payzyEnabled: boolean;
  codEnabled: boolean;
}

export const DEFAULT_STORE_SETTINGS: StoreSettingsRecord = {
  id: 'default',
  storeName: 'ElectroDealz.lk',
  tagline: 'Authorized Electronics & Audio',
  logoUrl: '',
  footerBio:
    'Sri Lanka’s trusted destination for 100% genuine smartwatches, ANC audio, power banks, and creator gadgets—backed by transparent digital warranty support and same-day Colombo dispatch.',
  copyrightText: 'ElectroDealz.lk. All rights reserved.',

  phone: '+94 77 123 4567',
  secondaryPhone: '+94 11 271 4567',
  whatsapp: '94771234567',
  whatsappGreeting: 'Hi ElectroDealz.lk! I need help choosing a gadget.',
  showFloatingWhatsapp: true,
  email: 'support@electrodealz.lk',
  address: '322E Galle Road, Mount Lavinia, Sri Lanka',
  shortAddress: '322E Galle Rd, Mount Lavinia',
  openingHours: '10:00 AM – 8:00 PM Daily',
  googleMapsUrl: 'https://maps.google.com/?q=322E+Galle+Road+Mount+Lavinia',

  announcementText: '100% Genuine Guaranteed',
  deliveryPromiseText: 'Same-Day Colombo Express • 1–3 Days Island-Wide',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  tiktokUrl: 'https://tiktok.com',

  freeShippingThreshold: 25000,
  codFee: 150,
  colomboShippingFee: 350,
  outstationShippingFee: 450,
  bankDetails: 'Commercial Bank — 1000-4928-9912 (ElectroDealz Pvt Ltd, Mount Lavinia)',
  kokoEnabled: true,
  mintpayEnabled: true,
  payzyEnabled: true,
  codEnabled: true,
};

let tableEnsured = false;

async function ensureConfigTable() {
  if (tableEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SiteConfig" (
      "key" TEXT NOT NULL PRIMARY KEY,
      "value" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    )
  `);
  tableEnsured = true;
}

export async function getStoreSettings(): Promise<StoreSettingsRecord> {
  try {
    await ensureConfigTable();
    const rows = await prisma.$queryRaw<Array<{ value: string }>>`
      SELECT "value" FROM "SiteConfig" WHERE "key" = 'site_settings' LIMIT 1
    `;
    if (!rows || rows.length === 0) {
      await saveStoreSettings(DEFAULT_STORE_SETTINGS);
      return DEFAULT_STORE_SETTINGS;
    }
    const parsed = JSON.parse(rows[0].value) as Partial<StoreSettingsRecord>;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(
  patch: Partial<StoreSettingsRecord>
): Promise<StoreSettingsRecord> {
  await ensureConfigTable();
  const existingRows = await prisma.$queryRaw<Array<{ value: string }>>`
    SELECT "value" FROM "SiteConfig" WHERE "key" = 'site_settings' LIMIT 1
  `;
  const current: StoreSettingsRecord =
    existingRows && existingRows[0]
      ? { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(existingRows[0].value) }
      : DEFAULT_STORE_SETTINGS;

  const merged: StoreSettingsRecord = {
    ...current,
    ...patch,
    freeShippingThreshold: Number(
      patch.freeShippingThreshold ?? current.freeShippingThreshold
    ),
    codFee: Number(patch.codFee ?? current.codFee),
    colomboShippingFee: Number(patch.colomboShippingFee ?? current.colomboShippingFee),
    outstationShippingFee: Number(
      patch.outstationShippingFee ?? current.outstationShippingFee
    ),
    showFloatingWhatsapp: Boolean(
      patch.showFloatingWhatsapp ?? current.showFloatingWhatsapp
    ),
    kokoEnabled: Boolean(patch.kokoEnabled ?? current.kokoEnabled),
    mintpayEnabled: Boolean(patch.mintpayEnabled ?? current.mintpayEnabled),
    payzyEnabled: Boolean(patch.payzyEnabled ?? current.payzyEnabled),
    codEnabled: Boolean(patch.codEnabled ?? current.codEnabled),
  };

  const jsonVal = JSON.stringify(merged);
  const nowIso = new Date().toISOString();

  await prisma.$executeRaw`
    INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
    VALUES ('site_settings', ${jsonVal}, ${nowIso})
    ON CONFLICT("key") DO UPDATE SET
      "value" = excluded."value",
      "updatedAt" = excluded."updatedAt"
  `;

  return merged;
}

export interface AdminCredentialsRecord {
  email: string;
  passwordHash: string;
}

export async function getAdminCredentials(): Promise<AdminCredentialsRecord> {
  await ensureConfigTable();
  const rows = await prisma.$queryRaw<Array<{ value: string }>>`
    SELECT "value" FROM "SiteConfig" WHERE "key" = 'admin_credentials' LIMIT 1
  `;
  if (!rows || rows.length === 0) {
    const defaultCreds: AdminCredentialsRecord = {
      email: 'admin@electrodealz.lk',
      passwordHash: await hashPassword('Admin@123'),
    };
    const nowIso = new Date().toISOString();
    const raw = JSON.stringify(defaultCreds);
    await prisma.$executeRaw`
      INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
      VALUES ('admin_credentials', ${raw}, ${nowIso})
    `;
    return defaultCreds;
  }
  return JSON.parse(rows[0].value) as AdminCredentialsRecord;
}

export async function updateAdminCredentials(
  email: string,
  newPassword: string
): Promise<{ email: string }> {
  await ensureConfigTable();
  const creds: AdminCredentialsRecord = {
    email: email.trim().toLowerCase(),
    passwordHash: await hashPassword(newPassword),
  };
  const nowIso = new Date().toISOString();
  const raw = JSON.stringify(creds);
  await prisma.$executeRaw`
    INSERT INTO "SiteConfig" ("key", "value", "updatedAt")
    VALUES ('admin_credentials', ${raw}, ${nowIso})
    ON CONFLICT("key") DO UPDATE SET
      "value" = excluded."value",
      "updatedAt" = excluded."updatedAt"
  `;
  return { email: creds.email };
}
