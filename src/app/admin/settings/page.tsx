import React from 'react';
import { getStoreSettings } from '@/lib/settings';
import { AdminSettingsClient } from '@/components/admin/AdminSettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
