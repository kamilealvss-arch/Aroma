import { StoreConfig } from '../../../shared/types/index.ts';
import {
  getStoredCustomCategories,
  getHiddenDefaultCategories,
  getStoredCustomSubcategories,
  getHiddenDefaultSubcategories,
  getStoredCategoryImages,
  applyCategoryConfigFromServer,
} from './categoryConfig.ts';
import {
  getStoredComboBanners,
  applyComboBannersFromServer,
} from './comboBannerConfig.ts';

export const STORE_CONFIG_MUTATED_EVENT = 'aroma-store-config-mutated';
const WEEKLY_SPECIAL_BANNER_BG_KEY = 'aroma_weekly_special_banner_bg_v2';
const BANNER_BG_UPDATED_EVENT = 'aroma-banner-bg-updated';

let isHydratingFromServer = false;

/**
 * Notifica o App.tsx que uma alteração visual/de categorias foi feita pelo usuário
 * e precisa ser sincronizada com o PostgreSQL/Supabase Storage.
 */
export function notifyStoreConfigMutated(): void {
  if (isHydratingFromServer) return;
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(STORE_CONFIG_MUTATED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function isStoreConfigEmpty(config: Partial<StoreConfig> | null | undefined): boolean {
  if (!config) return true;
  const hasCustomCats = (config.customCategories?.length || 0) > 0;
  const hasHiddenCats = (config.hiddenDefaultCategories?.length || 0) > 0;
  const hasCustomSubs = Object.keys(config.customSubcategories || {}).length > 0;
  const hasHiddenSubs = Object.keys(config.hiddenDefaultSubcategories || {}).length > 0;
  const hasCatImages = Object.keys(config.categoryImages || {}).length > 0;
  const hasWeeklyBanner = Boolean(config.weeklySpecialBannerBg?.trim());
  const hasComboBanners = Object.keys(config.comboBanners || {}).length > 0;

  return !(
    hasCustomCats ||
    hasHiddenCats ||
    hasCustomSubs ||
    hasHiddenSubs ||
    hasCatImages ||
    hasWeeklyBanner ||
    hasComboBanners
  );
}

function readWeeklyBannerBgLocal(): string {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem(WEEKLY_SPECIAL_BANNER_BG_KEY) || '';
  } catch {
    return '';
  }
}

function writeWeeklyBannerBgLocal(url: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      if (url) {
        localStorage.setItem(WEEKLY_SPECIAL_BANNER_BG_KEY, url);
      } else {
        localStorage.removeItem(WEEKLY_SPECIAL_BANNER_BG_KEY);
      }
    }
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new Event(BANNER_BG_UPDATED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function getLocalStoreConfigSnapshot(): StoreConfig {
  return {
    customCategories: getStoredCustomCategories(),
    hiddenDefaultCategories: getHiddenDefaultCategories(),
    customSubcategories: getStoredCustomSubcategories(),
    hiddenDefaultSubcategories: getHiddenDefaultSubcategories(),
    categoryImages: getStoredCategoryImages(),
    weeklySpecialBannerBg: readWeeklyBannerBgLocal(),
    comboBanners: getStoredComboBanners(),
    updatedAt: '',
  };
}

/**
 * Hidrata o estado local (memória + localStorage) com a configuração oficial do servidor
 * sem disparar novo evento de mutação em loop.
 */
export function hydrateLocalStoreConfig(serverConfig: StoreConfig): void {
  isHydratingFromServer = true;
  try {
    applyCategoryConfigFromServer({
      customCategories: serverConfig.customCategories || [],
      hiddenDefaultCategories: serverConfig.hiddenDefaultCategories || [],
      customSubcategories: serverConfig.customSubcategories || {},
      hiddenDefaultSubcategories: serverConfig.hiddenDefaultSubcategories || {},
      categoryImages: serverConfig.categoryImages || {},
    });
    applyComboBannersFromServer(serverConfig.comboBanners || {});
    writeWeeklyBannerBgLocal(serverConfig.weeklySpecialBannerBg || '');
  } finally {
    isHydratingFromServer = false;
  }
}
