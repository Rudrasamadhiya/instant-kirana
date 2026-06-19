import { translations, LangCode } from './translations';
import { useApp } from '../store';

// ─── useT — main translation hook ────────────────────────
// Usage:  const t = useT();  t.vegetables  →  "सब्ज़ियां" (in Hindi)
export function useT() {
  const lang = useApp(s => s.language) as LangCode;
  return translations[lang] ?? translations['en'];
}

// ─── t() — static helper (outside React) ─────────────────
export function getT(lang: LangCode) {
  return translations[lang] ?? translations['en'];
}
