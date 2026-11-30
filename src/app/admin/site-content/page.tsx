import React from 'react';
import { getAdminCredentials, getStoreSettings } from '@/lib/settings';
import { AdminSiteDataClient } from '@/components/admin/AdminSiteDataClient';

export const dynamic = 'force-dynamic';

export default async function AdminSiteContentPage() {
  const [settings, creds] = await Promise.all([
    getStoreSettings(),
    getAdminCredentials(),
  ]);

  return <AdminSiteDataClient initialSettings={settings} adminEmail={creds.email} />;
}
