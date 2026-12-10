import crypto from 'crypto';
import { StoreConfig } from '../../shared/types/index.ts';
import { prisma } from './prisma.ts';

const STORE_CONFIG_ID = 'default';
const STORE_CONFIG_TTL_MS = 15_000;

export const EMPTY_STORE_CONFIG: StoreConfig = {
  customCategories: [],
  hiddenDefaultCategories: [],
  customSubcategories: {},
  hiddenDefaultSubcategories: {},
  categoryImages: {},
  weeklySpecialBannerBg: '',
  comboBanners: {},
  updatedAt: '',
};

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const clean = raw
    .filter((x): x is string => typeof x === 'string')
    .map((x) => x.trim())
    .filter((x) => x.length > 0);
  return Array.from(new Set(clean));
}

function sanitizeStringArrayMap(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = k.trim();
    if (!cleanKey) continue;
    const arr = sanitizeStringArray(v);
    if (arr.length > 0) {
      result[cleanKey] = arr;
    }
  }
  return result;
}

function sanitizeStringMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = k.trim();
    if (!cleanKey || typeof v !== 'string') continue;
    const val = v.trim();
    if (val.length > 0) {
      result[cleanKey] = val;
    }
  }
  return result;
}

export function sanitizeStoreConfig(
  raw: unknown,
  updatedAtFallback: string = ''
): StoreConfig {
  const obj =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  return {
    customCategories: sanitizeStringArray(obj.customCategories),
    hiddenDefaultCategories: sanitizeStringArray(obj.hiddenDefaultCategories),
    customSubcategories: sanitizeStringArrayMap(obj.customSubcategories),
    hiddenDefaultSubcategories: sanitizeStringArrayMap(obj.hiddenDefaultSubcategories),
    categoryImages: sanitizeStringMap(obj.categoryImages),
    weeklySpecialBannerBg:
      typeof obj.weeklySpecialBannerBg === 'string'
        ? obj.weeklySpecialBannerBg.trim()
        : '',
    comboBanners: sanitizeStringMap(obj.comboBanners),
    updatedAt:
      updatedAtFallback ||
      (typeof obj.updatedAt === 'string' ? obj.updatedAt : ''),
  };
}

function computeConfigEtag(config: StoreConfig): string {
  const hash = crypto
    .createHash('sha1')
    .update(JSON.stringify(config))
    .digest('hex');
  return `"storecfg-${hash}"`;
}

function isMissingTableError(err: any): boolean {
  const msg = String(err?.message || '');
  return (
    err?.code === 'P2021' ||
    msg.includes('42P01') ||
    msg.includes('does not exist')
  );
}

async function ensureStoreConfigTable(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "StoreConfig" (
      "id" TEXT NOT NULL,
      "data" TEXT NOT NULL DEFAULT '{}',
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "StoreConfig_pkey" PRIMARY KEY ("id")
    )
  `);
}

let cachedConfig: StoreConfig | null = null;
let cachedEtag: string = computeConfigEtag(EMPTY_STORE_CONFIG);
let lastSyncedAt = 0;
let memoryFallbackConfig: StoreConfig = { ...EMPTY_STORE_CONFIG };

async function readRowWithSelfHealing(): Promise<{ data: string; updatedAt: Date } | null> {
  try {
    return await prisma.storeConfig.findUnique({
      where: { id: STORE_CONFIG_ID },
      select: { data: true, updatedAt: true },
    });
  } catch (err) {
    if (isMissingTableError(err)) {
      await ensureStoreConfigTable();
      return prisma.storeConfig.findUnique({
        where: { id: STORE_CONFIG_ID },
        select: { data: true, updatedAt: true },
      });
    }
    throw err;
  }
}

export async function getStoreConfig(
  force: boolean = false
): Promise<{ config: StoreConfig; etag: string }> {
  if (!process.env.DATABASE_URL) {
    return {
      config: memoryFallbackConfig,
      etag: computeConfigEtag(memoryFallbackConfig),
    };
  }

  const now = Date.now();
  if (
    !force &&
    !process.env.VERCEL &&
    cachedConfig &&
    now - lastSyncedAt < STORE_CONFIG_TTL_MS
  ) {
    return { config: cachedConfig, etag: cachedEtag };
  }

  try {
    const row = await readRowWithSelfHealing();
    if (!row) {
      cachedConfig = { ...EMPTY_STORE_CONFIG };
      cachedEtag = computeConfigEtag(cachedConfig);
      lastSyncedAt = Date.now();
      return { config: cachedConfig, etag: cachedEtag };
    }

    let parsed: unknown = {};
    try {
      parsed = row.data ? JSON.parse(row.data) : {};
    } catch {
      parsed = {};
    }

    const config = sanitizeStoreConfig(parsed, row.updatedAt.toISOString());
    cachedConfig = config;
    cachedEtag = computeConfigEtag(config);
    lastSyncedAt = Date.now();
    return { config, etag: cachedEtag };
  } catch (err) {
    console.warn('⚠️  Erro ao buscar StoreConfig no PostgreSQL:', err);
    const fallback = cachedConfig || memoryFallbackConfig;
    return { config: fallback, etag: computeConfigEtag(fallback) };
  }
}

export async function updateStoreConfig(
  patch: Partial<StoreConfig>
): Promise<{ config: StoreConfig; etag: string }> {
  const { config: current } = await getStoreConfig(true);

  const mergedCandidate = {
    customCategories:
      patch.customCategories !== undefined ? patch.customCategories : current.customCategories,
    hiddenDefaultCategories:
      patch.hiddenDefaultCategories !== undefined
        ? patch.hiddenDefaultCategories
        : current.hiddenDefaultCategories,
    customSubcategories:
      patch.customSubcategories !== undefined
        ? patch.customSubcategories
        : current.customSubcategories,
    hiddenDefaultSubcategories:
      patch.hiddenDefaultSubcategories !== undefined
        ? patch.hiddenDefaultSubcategories
        : current.hiddenDefaultSubcategories,
    categoryImages:
      patch.categoryImages !== undefined ? patch.categoryImages : current.categoryImages,
    weeklySpecialBannerBg:
      patch.weeklySpecialBannerBg !== undefined
        ? patch.weeklySpecialBannerBg
        : current.weeklySpecialBannerBg,
    comboBanners:
      patch.comboBanners !== undefined ? patch.comboBanners : current.comboBanners,
  };

  const normalized = sanitizeStoreConfig(mergedCandidate);
  const serialized = JSON.stringify({
    customCategories: normalized.customCategories,
    hiddenDefaultCategories: normalized.hiddenDefaultCategories,
    customSubcategories: normalized.customSubcategories,
    hiddenDefaultSubcategories: normalized.hiddenDefaultSubcategories,
    categoryImages: normalized.categoryImages,
    weeklySpecialBannerBg: normalized.weeklySpecialBannerBg,
    comboBanners: normalized.comboBanners,
  });

  if (!process.env.DATABASE_URL) {
    const nextLocal: StoreConfig = {
      ...normalized,
      updatedAt: new Date().toISOString(),
    };
    memoryFallbackConfig = nextLocal;
    return { config: nextLocal, etag: computeConfigEtag(nextLocal) };
  }

  const upsertRow = () =>
    prisma.storeConfig.upsert({
      where: { id: STORE_CONFIG_ID },
      create: { id: STORE_CONFIG_ID, data: serialized },
      update: { data: serialized },
      select: { id: true, updatedAt: true },
    });

  let savedRow: { id: string; updatedAt: Date };
  try {
    savedRow = await upsertRow();
  } catch (err) {
    if (isMissingTableError(err)) {
      await ensureStoreConfigTable();
      savedRow = await upsertRow();
    } else {
      throw err;
    }
  }

  const savedConfig: StoreConfig = {
    ...normalized,
    updatedAt: savedRow.updatedAt.toISOString(),
  };

  cachedConfig = savedConfig;
  cachedEtag = computeConfigEtag(savedConfig);
  lastSyncedAt = Date.now();

  return { config: savedConfig, etag: cachedEtag };
}

export const storeConfigDb = {
  getStoreConfig,
  updateStoreConfig,
};
