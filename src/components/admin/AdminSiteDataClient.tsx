'use client';

import React, { useRef, useState } from 'react';
import { StoreSettingsRecord } from '@/lib/settings';
import {
  CheckCircle2,
  Globe,
  KeyRound,
  MapPin,
  Phone,
  Save,
  Share2,
  Upload,
  X,
} from 'lucide-react';

export function AdminSiteDataClient({
  initialSettings,
  adminEmail,
}: {
  initialSettings: StoreSettingsRecord;
  adminEmail: string;
}) {
  const [form, setForm] = useState<StoreSettingsRecord>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Admin Password Change state
  const [loginEmail, setLoginEmail] = useState(adminEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('folder', 'icons');
      fd.append('files', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.urls?.[0]) {
        setForm((prev) => ({ ...prev, logoUrl: data.urls[0] }));
      }
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleSaveSiteData = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setForm(data.settings);
        setSavedToast(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    setPwStatus(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newEmail: loginEmail,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwStatus({ ok: false, msg: data.error || 'Failed to update password' });
      } else {
        setPwStatus({
          ok: true,
          msg: `Admin login updated for ${data.email}!`,
        });
        setCurrentPassword('');
        setNewPassword('');
      }
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-8">
      <form onSubmit={handleSaveSiteData} className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Site Data, Contact Info & Store Branding
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Customize your store name, logo, showroom address, phone numbers, WhatsApp, hours &
              social links across the entire live website
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Publishing...' : 'Publish Site Changes'}
          </button>
        </div>

        {savedToast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Site data published! Header, Footer, WhatsApp links, and contact details are updated
            live across your website.
          </div>
        )}

        {/* Section 1: Brand Identity, Logo & Bio */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Globe className="h-4 w-4 text-blue-600" /> 1. Brand Identity, Logo & Footer Bio
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">Website / Brand Name</label>
              <input
                type="text"
                required
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="ElectroDealz.lk"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-medium"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Header Sub-Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="Authorized Electronics & Audio"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            {/* Custom Store Logo Upload */}
            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700 block mb-1.5">
                Store Logo (Optional Custom PNG / SVG / WEBP)
              </label>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                {form.logoUrl ? (
                  <div className="relative flex h-12 items-center rounded-lg border border-slate-200 bg-white px-3">
                    <img
                      src={form.logoUrl}
                      alt="Store Logo"
                      className="h-8 w-auto object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, logoUrl: '' })}
                      title="Remove custom logo"
                      className="ml-2 rounded-full bg-rose-100 p-1 text-rose-600 hover:bg-rose-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500">
                    Using default ElectroDealz icon mark
                  </div>
                )}

                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".png,.svg,.webp,.jpg,.jpeg"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Upload className="h-3.5 w-3.5 text-blue-600" />
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo File'}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700">Footer Store Description / Bio</label>
              <textarea
                rows={2}
                value={form.footerBio}
                onChange={(e) => setForm({ ...form, footerBio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700">Footer Copyright Line</label>
              <input
                type="text"
                value={form.copyrightText}
                onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Phone Numbers, WhatsApp, Address & Opening Hours */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Phone className="h-4 w-4 text-emerald-600" /> 2. Phone Numbers, WhatsApp, Address &
            Working Hours
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">Primary Hotline Number *</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+94 77 123 4567"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-medium"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">
                Secondary / Showroom Landline (Optional)
              </label>
              <input
                type="text"
                value={form.secondaryPhone}
                onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
                placeholder="+94 11 271 4567"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">
                Official WhatsApp Number (Country code without +)
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="94771234567"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Support Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="support@electrodealz.lk"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 font-medium text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-blue-600" /> Full Store / Showroom Address
                (Footer & Receipts)
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="322E Galle Road, Mount Lavinia, Sri Lanka"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">
                Short Location Label (Top Navigation Bar)
              </label>
              <input
                type="text"
                value={form.shortAddress}
                onChange={(e) => setForm({ ...form, shortAddress: e.target.value })}
                placeholder="322E Galle Rd, Mount Lavinia"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Store Opening / Support Hours</label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                placeholder="10:00 AM – 8:00 PM Daily"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Google Maps Location URL</label>
              <input
                type="url"
                value={form.googleMapsUrl}
                onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">
                Default Floating WhatsApp Greeting
              </label>
              <input
                type="text"
                value={form.whatsappGreeting}
                onChange={(e) => setForm({ ...form, whatsappGreeting: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-slate-800">
                <span>Display Floating WhatsApp Chat Button on Storefront</span>
                <input
                  type="checkbox"
                  checked={form.showFloatingWhatsapp}
                  onChange={(e) =>
                    setForm({ ...form, showFloatingWhatsapp: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Section 3: Top Announcement Bar & Social Media Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Share2 className="h-4 w-4 text-indigo-600" /> 3. Header Announcement Strip & Social
            Media Links
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">Top Trust Highlight Text</label>
              <input
                type="text"
                value={form.announcementText}
                onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
                placeholder="100% Genuine Guaranteed"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Top Delivery Promise Text</label>
              <input
                type="text"
                value={form.deliveryPromiseText}
                onChange={(e) => setForm({ ...form, deliveryPromiseText: e.target.value })}
                placeholder="Same-Day Colombo Express • 1–3 Days Island-Wide"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Facebook Page URL</label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                placeholder="https://facebook.com/yourpage"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700">Instagram Profile URL</label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/yourhandle"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-medium text-slate-700">TikTok Profile URL (Optional)</label>
              <input
                type="url"
                value={form.tiktokUrl}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
                placeholder="https://tiktok.com/@yourhandle"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Section 4: Admin Account Security (Email & Password Update) */}
      <form
        onSubmit={handlePasswordUpdate}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
          <KeyRound className="h-4 w-4 text-amber-600" /> 4. Admin Login Email & Password Security
        </div>
        <p className="text-slate-500">
          Update the credentials used to sign in at <code>/admin/login</code>.
        </p>

        {pwStatus && (
          <div
            className={`rounded-xl px-4 py-2.5 font-medium ${
              pwStatus.ok
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {pwStatus.msg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="font-medium text-slate-700">Admin Login Email *</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-medium"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">Current Password *</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">New Password (Min 6 chars) *</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPw}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
        >
          {savingPw ? 'Updating Credentials...' : 'Update Admin Login Credentials'}
        </button>
      </form>
    </div>
  );
}
