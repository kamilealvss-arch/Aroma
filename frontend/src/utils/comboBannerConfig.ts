import { Product } from '../../../shared/types/index.ts';
import { notifyStoreConfigMutated } from './storeConfigSync.ts';

export const COMBO_BANNERS_KEY = 'aroma_combo_carousel_banners_v1';
export const COMBO_BANNERS_UPDATED_EVENT = 'aroma-combo-banners-updated';

let inMemoryComboBanners: Record<string, string> | null = null;

function normalizeComboName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const DEFAULT_COMBO_BANNERS_BY_NAME: Record<string, string> = {
  'combo estrela': '/images/combo-estrela-banner.jpg',
  'combo cafe da manha': '/images/combo-cafe-da-manha-banner.jpg',
  'combo cafe da tarde': '/images/combo-aroma-banner.jpg',
  'combo aroma': '/images/combo-aroma-banner.jpg',
};

function emitComboBannersUpdated(notifyServer: boolean = true): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(COMBO_BANNERS_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
  if (notifyServer) {
    notifyStoreConfigMutated();
  }
}

export function getStoredComboBanners(): Record<string, string> {
  if (inMemoryComboBanners !== null) {
    return { ...inMemoryComboBanners };
  }
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(COMBO_BANNERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof k === 'string' && k.trim().length > 0 && typeof v === 'string' && v.trim().length > 0) {
        result[k] = v;
      }
    }
    inMemoryComboBanners = result;
    return { ...result };
  } catch {
    return {};
  }
}

export function getComboBannerUrl(combo: Pick<Product, 'id' | 'name'>): string {
  const stored = getStoredComboBanners();
  const normalizedName = normalizeComboName(combo.name || '');
  return (
    stored[combo.id] ||
    stored[normalizedName] ||
    DEFAULT_COMBO_BANNERS_BY_NAME[normalizedName] ||
    ''
  );
}

export function hasCustomComboBanner(combo: Pick<Product, 'id' | 'name'>): boolean {
  const stored = getStoredComboBanners();
  const normalizedName = normalizeComboName(combo.name || '');
  return Boolean(stored[combo.id] || stored[normalizedName]);
}

export function setComboBannerInConfig(comboId: string, dataUrl: string): boolean {
  const key = comboId.trim();
  if (!key) return false;
  const next = { ...getStoredComboBanners() };
  const trimmedUrl = dataUrl.trim();
  if (trimmedUrl) {
    next[key] = trimmedUrl;
  } else {
    delete next[key];
  }
  inMemoryComboBanners = next;

  try {
    if (typeof localStorage !== 'undefined') {
      if (Object.keys(next).length > 0) {
        localStorage.setItem(COMBO_BANNERS_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(COMBO_BANNERS_KEY);
      }
    }
  } catch {
    // fallback em memória preserva até sincronizar URL do Storage
  }

  emitComboBannersUpdated(true);
  return true;
}

export function removeComboBannerInConfig(comboId: string): void {
  const key = comboId.trim();
  if (!key) return;
  const next = { ...getStoredComboBanners() };
  if (!(key in next)) return;
  delete next[key];
  inMemoryComboBanners = next;

  try {
    if (typeof localStorage !== 'undefined') {
      if (Object.keys(next).length > 0) {
        localStorage.setItem(COMBO_BANNERS_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(COMBO_BANNERS_KEY);
      }
    }
  } catch {
    // ignore
  }
  emitComboBannersUpdated(true);
}

export function applyComboBannersFromServer(banners: Record<string, string>): void {
  inMemoryComboBanners = { ...(banners || {}) };
  try {
    if (typeof localStorage !== 'undefined') {
      if (Object.keys(inMemoryComboBanners).length > 0) {
        localStorage.setItem(COMBO_BANNERS_KEY, JSON.stringify(inMemoryComboBanners));
      } else {
        localStorage.removeItem(COMBO_BANNERS_KEY);
      }
    }
  } catch {
    // ignore
  }
  emitComboBannersUpdated(false);
}
