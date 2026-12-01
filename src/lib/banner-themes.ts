export interface BannerThemePreset {
  id: string;
  label: string;
  dbValue: string;
  background: string;
  glowPrimary: string;
  glowSecondary: string;
  accentHex: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  ctaBg: string;
  ctaHoverBg: string;
  ctaShadow: string;
  swatch: string;
}

export const BANNER_THEMES: BannerThemePreset[] = [
  {
    id: 'cobalt',
    label: 'Midnight Cobalt',
    dbValue: 'from-slate-950 via-blue-950 to-indigo-950',
    background: 'linear-gradient(125deg, #050a18 0%, #0c1d45 50%, #11182c 100%)',
    glowPrimary: 'rgba(59, 130, 246, 0.34)',
    glowSecondary: 'rgba(99, 102, 241, 0.22)',
    accentHex: '#60a5fa',
    badgeBg: 'rgba(59, 130, 246, 0.16)',
    badgeBorder: 'rgba(96, 165, 250, 0.35)',
    badgeText: '#bfdbfe',
    ctaBg: '#2563eb',
    ctaHoverBg: '#3b82f6',
    ctaShadow: '0 10px 28px -6px rgba(37, 99, 235, 0.55)',
    swatch: 'linear-gradient(135deg, #0f172a, #1d4ed8)',
  },
  {
    id: 'emerald',
    label: 'Obsidian Emerald',
    dbValue: 'from-zinc-950 via-emerald-950 to-slate-950',
    background: 'linear-gradient(125deg, #050e0c 0%, #092d24 50%, #0b1522 100%)',
    glowPrimary: 'rgba(16, 185, 129, 0.30)',
    glowSecondary: 'rgba(20, 184, 166, 0.20)',
    accentHex: '#34d399',
    badgeBg: 'rgba(16, 185, 129, 0.16)',
    badgeBorder: 'rgba(52, 211, 153, 0.35)',
    badgeText: '#a7f3d0',
    ctaBg: '#059669',
    ctaHoverBg: '#10b981',
    ctaShadow: '0 10px 28px -6px rgba(16, 185, 129, 0.5)',
    swatch: 'linear-gradient(135deg, #09090b, #059669)',
  },
  {
    id: 'crimson',
    label: 'Crimson Flash',
    dbValue: 'from-slate-950 via-rose-950 to-slate-950',
    background: 'linear-gradient(125deg, #13060a 0%, #3d0f1e 50%, #131122 100%)',
    glowPrimary: 'rgba(244, 63, 94, 0.30)',
    glowSecondary: 'rgba(249, 115, 22, 0.18)',
    accentHex: '#fb7185',
    badgeBg: 'rgba(244, 63, 94, 0.16)',
    badgeBorder: 'rgba(251, 113, 133, 0.36)',
    badgeText: '#fecdd3',
    ctaBg: '#e11d48',
    ctaHoverBg: '#f43f5e',
    ctaShadow: '0 10px 28px -6px rgba(225, 29, 72, 0.5)',
    swatch: 'linear-gradient(135deg, #1c0810, #e11d48)',
  },
  {
    id: 'violet',
    label: 'Violet Studio',
    dbValue: 'from-slate-950 via-violet-950 to-indigo-950',
    background: 'linear-gradient(125deg, #0b0718 0%, #24134a 50%, #101528 100%)',
    glowPrimary: 'rgba(139, 92, 246, 0.32)',
    glowSecondary: 'rgba(236, 72, 153, 0.20)',
    accentHex: '#a78bfa',
    badgeBg: 'rgba(139, 92, 246, 0.18)',
    badgeBorder: 'rgba(167, 139, 250, 0.38)',
    badgeText: '#ddd6fe',
    ctaBg: '#7c3aed',
    ctaHoverBg: '#8b5cf6',
    ctaShadow: '0 10px 28px -6px rgba(124, 58, 237, 0.5)',
    swatch: 'linear-gradient(135deg, #120926, #7c3aed)',
  },
  {
    id: 'obsidian',
    label: 'Titanium Dark',
    dbValue: 'from-neutral-950 via-zinc-900 to-slate-950',
    background: 'linear-gradient(125deg, #09090b 0%, #181a20 52%, #0d1320 100%)',
    glowPrimary: 'rgba(148, 163, 184, 0.22)',
    glowSecondary: 'rgba(56, 189, 248, 0.16)',
    accentHex: '#38bdf8',
    badgeBg: 'rgba(255, 255, 255, 0.08)',
    badgeBorder: 'rgba(255, 255, 255, 0.22)',
    badgeText: '#e2e8f0',
    ctaBg: '#ffffff',
    ctaHoverBg: '#e2e8f0',
    ctaShadow: '0 10px 28px -6px rgba(255, 255, 255, 0.22)',
    swatch: 'linear-gradient(135deg, #09090b, #3f3f46)',
  },
];

export function resolveBannerTheme(bgGradient?: string | null): BannerThemePreset {
  const raw = (bgGradient || '').toLowerCase();
  if (raw.includes('emerald') || raw.includes('green') || raw.includes('teal')) {
    return BANNER_THEMES[1];
  }
  if (raw.includes('rose') || raw.includes('red') || raw.includes('crimson')) {
    return BANNER_THEMES[2];
  }
  if (raw.includes('violet') || raw.includes('purple') || raw.includes('pink')) {
    return BANNER_THEMES[3];
  }
  if (raw.includes('obsidian') || raw.includes('neutral') || raw.includes('titanium')) {
    return BANNER_THEMES[4];
  }
  return BANNER_THEMES[0];
}
