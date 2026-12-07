import { Framework, FrameworkLogo } from './type';

type LogoPalette = {
  bg: string;
  accent: string;
  label: string;
};

const LOGO_PALETTE_MAP: Record<string, LogoPalette> = {
  HKEX_C2: { bg: '#0E4C92', accent: '#1D74D6', label: 'HKEX' },
  ISSB_S1_S2: { bg: '#0B6E5C', accent: '#12A68C', label: 'ISSB' },
  GRI_STD: { bg: '#1B5E20', accent: '#388E3C', label: 'GRI' },
  MSCI_ESG: { bg: '#1F3A93', accent: '#3B64D6', label: 'MSCI' },
  SP_CSA: { bg: '#A6192E', accent: '#D62839', label: 'S&P' },
  SASB_CG_AA: { bg: '#006064', accent: '#0097A7', label: 'SASB' },
};

const FALLBACK_PALETTES = [
  { bg: '#0B6E5C', accent: '#12A68C' },
  { bg: '#1D4ED8', accent: '#3B82F6' },
  { bg: '#6D28D9', accent: '#8B5CF6' },
  { bg: '#B45309', accent: '#F59E0B' },
];

export const buildDefaultLogoDataUrl = (code?: string, name?: string) => {
  const key = (code || '').toUpperCase();
  const preset = LOGO_PALETTE_MAP[key];
  const hash = (key || name || 'ESG')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const fallback = FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
  const bg = preset?.bg || fallback.bg;
  const accent = preset?.accent || fallback.accent;
  const rawLabel =
    preset?.label ||
    (key ? key.split('_')[0].slice(0, 4) : (name || 'ESG').slice(0, 2));
  const label = rawLabel.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fontSize = label.length >= 4 ? 14 : 16;

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">',
    '<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">',
    `<stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="${accent}"/>`,
    '</linearGradient></defs>',
    '<rect width="64" height="64" rx="14" fill="url(#g)"/>',
    `<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="0.5">${label}</text>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const buildDefaultLogoList = (
  code?: string,
  name?: string,
): FrameworkLogo[] => [
  {
    name: `${(code || 'framework').toLowerCase()}-logo.svg`,
    url: buildDefaultLogoDataUrl(code, name),
  },
];

export const resolveFrameworkLogoUrl = (framework: Partial<Framework>) => {
  const first = framework.lgList?.find(item => Boolean(item?.url))?.url;
  return first || framework.lgUrl || '';
};
