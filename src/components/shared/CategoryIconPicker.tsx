'use client';

import React, { useRef, useState } from 'react';
import {
  BatteryCharging,
  Cable,
  Camera,
  Cpu,
  Gamepad2,
  HardDrive,
  Headphones,
  Laptop,
  Mic,
  Smartphone,
  Sparkles,
  Speaker,
  Tv,
  Upload,
  Watch,
  Wifi,
} from 'lucide-react';

export const PRESET_CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  Watch,
  Headphones,
  Speaker,
  BatteryCharging,
  Wifi,
  Camera,
  Smartphone,
  Laptop,
  Gamepad2,
  Cpu,
  Tv,
  Mic,
  HardDrive,
  Cable,
  Sparkles,
};

const QUICK_EMOJIS = ['⌚', '🎧', '🔊', '🔋', '📱', '💻', '🎮', '📷', '📡', '🔌', '🖥️', '🚁'];

export function isImageIconUrl(icon?: string | null): boolean {
  if (!icon) return false;
  return (
    icon.startsWith('/') ||
    icon.startsWith('http://') ||
    icon.startsWith('https://') ||
    icon.startsWith('data:image/')
  );
}

export function CategoryIconDisplay({
  icon,
  className = 'h-6 w-6',
}: {
  icon?: string | null;
  className?: string;
}) {
  if (!icon) {
    return <Watch className={className} />;
  }

  if (isImageIconUrl(icon)) {
    return (
      <img
        src={icon}
        alt="Category icon"
        className={`${className} object-contain rounded`}
      />
    );
  }

  const Preset = PRESET_CATEGORY_ICONS[icon];
  if (Preset) {
    return <Preset className={className} />;
  }

  return (
    <span className="text-xl leading-none select-none" role="img" aria-label="icon">
      {icon}
    </span>
  );
}

export function CustomIconSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (nextIcon: string) => void;
}) {
  const [mode, setMode] = useState<'PRESET' | 'UPLOAD' | 'CUSTOM'>(
    isImageIconUrl(value)
      ? 'UPLOAD'
      : PRESET_CATEGORY_ICONS[value]
        ? 'PRESET'
        : 'CUSTOM'
  );
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleIconFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadErr('');
    try {
      const fd = new FormData();
      fd.append('folder', 'icons');
      fd.append('files', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.urls?.[0]) {
        setUploadErr(data.error || 'Upload failed');
      } else {
        onChange(data.urls[0]);
      }
    } catch {
      setUploadErr('Upload error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-3 text-xs">
      {/* Header + Live Preview */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-600 shadow-sm">
            <CategoryIconDisplay icon={value} className="h-5 w-5" />
          </div>
          <div>
            <div className="font-medium text-slate-900">Category Icon</div>
            <div className="text-[10px] text-slate-500">
              Choose a preset icon, upload your own SVG/PNG, or pick an emoji
            </div>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
          {[
            { id: 'PRESET', label: 'Presets' },
            { id: 'UPLOAD', label: 'Upload File' },
            { id: 'CUSTOM', label: 'Emoji / URL' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMode(t.id as 'PRESET' | 'UPLOAD' | 'CUSTOM')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                mode === t.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode 1: Visual Preset Grid */}
      {mode === 'PRESET' && (
        <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5">
          {Object.entries(PRESET_CATEGORY_ICONS).map(([iconName, IconComp]) => {
            const active = value === iconName;
            return (
              <button
                key={iconName}
                type="button"
                onClick={() => onChange(iconName)}
                title={iconName}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2 transition ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-500'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                <IconComp className="h-4 w-4" />
                <span className="text-[9px] font-semibold truncate max-w-full">{iconName}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 2: Local Custom Image / SVG / PNG Upload */}
      {mode === 'UPLOAD' && (
        <div className="space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept=".png,.svg,.webp,.jpg,.jpeg,.gif,.ico"
            onChange={handleIconFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-300 bg-white py-3 text-xs font-medium text-blue-700 hover:bg-blue-50/50"
          >
            <Upload className="h-4 w-4" />
            {uploading
              ? 'Uploading Custom Icon...'
              : 'Browse Local SVG / PNG / WEBP Icon from Computer'}
          </button>
          {isImageIconUrl(value) && (
            <div className="text-[11px] font-medium text-emerald-700 truncate">
              Active icon file: {value}
            </div>
          )}
          {uploadErr && <div className="text-[11px] font-bold text-rose-600">{uploadErr}</div>}
        </div>
      )}

      {/* Mode 3: Custom Emoji or External URL */}
      {mode === 'CUSTOM' && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => onChange(em)}
                className={`h-8 w-8 rounded-lg border text-base flex items-center justify-center ${
                  value === em
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 bg-white hover:bg-slate-100'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type any emoji (e.g. 🎧) or paste custom icon URL..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
        </div>
      )}
    </div>
  );
}
