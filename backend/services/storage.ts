import { StoreConfig } from '../../shared/types/index.ts';

const MIME_EXTENSION_MAP: Record<string, string> = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

class ImageValidationError extends Error {
  public readonly statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ImageValidationError';
  }
}

let bucketEnsured = false;

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/**
 * Valida magic bytes para garantir que o conteúdo decodificado corresponde a PNG, JPEG ou WebP.
 * Bloqueia uploads mascarados (ex.: SVG/HTML renomeado para image/png).
 */
function hasValidImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (mimeType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  // JPEG: FF D8 FF
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  // WebP: "RIFF" .... "WEBP"
  if (mimeType === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  return false;
}

/**
 * Valida URLs de imagem (http/https, caminho relativo ou data:image segura em PNG/JPEG/WebP).
 * Bloqueia explicitamente SVG (Stored XSS), javascript:, data:text/html etc.
 */
export function validateSafeImageUrl(url: string | undefined, fieldName: string): string | undefined {
  if (url === undefined || url === null) return undefined;
  const trimmed = String(url).trim();
  if (trimmed === '') return '';

  if (trimmed.startsWith('data:')) {
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) {
      throw new ImageValidationError(`Formato de imagem inválido em ${fieldName}.`);
    }
    const header = trimmed.slice(5, commaIdx).toLowerCase();
    if (!header.includes(';base64')) {
      throw new ImageValidationError(`Apenas imagens Base64 são permitidas em ${fieldName}.`);
    }
    const mimeType = header.split(';')[0] || '';
    if (!MIME_EXTENSION_MAP[mimeType]) {
      throw new ImageValidationError(
        `Tipo de imagem não permitido em ${fieldName} (${mimeType}). Use PNG, JPEG ou WebP.`
      );
    }
    const base64Data = trimmed.slice(commaIdx + 1);
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      throw new ImageValidationError(`A imagem em ${fieldName} excede o limite de 5 MB ou está vazia.`);
    }
    if (!hasValidImageMagicBytes(new Uint8Array(buffer), mimeType)) {
      throw new ImageValidationError(`O arquivo enviado em ${fieldName} não corresponde a uma imagem ${mimeType} válida.`);
    }
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new ImageValidationError(`Protocolo de URL não permitido em ${fieldName}.`);
    }
    return trimmed;
  } catch (err) {
    if (err instanceof ImageValidationError) throw err;
    throw new ImageValidationError(`URL de imagem inválida em ${fieldName}.`);
  }
}

function getStorageConfig() {
  const supabaseUrl = (process.env.SUPABASE_URL || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'product-images').trim();
  return { supabaseUrl, serviceKey, bucket };
}

function buildAuthHeaders(serviceKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
  };
  if (!serviceKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

async function ensurePublicBucket(supabaseUrl: string, serviceKey: string, bucket: string): Promise<boolean> {
  if (bucketEnsured) return true;

  try {
    const res = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
      method: 'POST',
      headers: {
        ...buildAuthHeaders(serviceKey),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: bucket,
        name: bucket,
        public: true,
        allowed_mime_types: ['image/png', 'image/jpeg', 'image/webp'],
        file_size_limit: MAX_IMAGE_BYTES,
      }),
    });
    if (res.ok || res.status === 409) {
      bucketEnsured = true;
      return true;
    }
    return false;
  } catch (err: any) {
    console.warn('⚠️  Supabase Storage: falha ao criar bucket:', err?.message || err);
    return false;
  }
}

async function putObjectToStorage(
  supabaseUrl: string,
  serviceKey: string,
  bucket: string,
  objectPath: string,
  mimeType: string,
  bytes: Uint8Array
): Promise<Response> {
  return fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
    method: 'POST',
    headers: {
      ...buildAuthHeaders(serviceKey),
      'Content-Type': mimeType,
      'x-upsert': 'true',
      'cache-control': '31536000',
    },
    body: new Blob([bytes as unknown as BlobPart], { type: mimeType }),
  });
}

export async function uploadDataUrlIfConfigured(
  dataUrl: string | undefined,
  filePrefix: string
): Promise<string | undefined> {
  if (!dataUrl || !dataUrl.startsWith('data:')) {
    return dataUrl;
  }

  // Sempre valida MIME allowlist, tamanho e magic bytes mesmo sem Supabase Storage
  validateSafeImageUrl(dataUrl, filePrefix);

  if (!isSupabaseStorageConfigured()) {
    return dataUrl;
  }

  const commaIdx = dataUrl.indexOf(',');
  const header = dataUrl.slice(5, commaIdx);
  const mimeType = (header.split(';')[0] || '').toLowerCase();
  const ext = MIME_EXTENSION_MAP[mimeType];
  if (!ext) {
    throw new Error(`Tipo de imagem não suportado: ${mimeType}`);
  }

  const base64Data = dataUrl.slice(commaIdx + 1);
  const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, '_') || 'img';
  const objectPath = `${safePrefix}-${Date.now()}.${ext}`;
  const { supabaseUrl, serviceKey, bucket } = getStorageConfig();

  try {
    const buffer = Buffer.from(base64Data, 'base64');
    const bytes = new Uint8Array(buffer);

    let res = await putObjectToStorage(supabaseUrl, serviceKey, bucket, objectPath, mimeType, bytes);

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      const shouldCreateBucket =
        !bucketEnsured &&
        (res.status === 400 || res.status === 404 || errorText.toLowerCase().includes('bucket not found'));

      if (shouldCreateBucket) {
        const created = await ensurePublicBucket(supabaseUrl, serviceKey, bucket);
        if (created) {
          res = await putObjectToStorage(supabaseUrl, serviceKey, bucket, objectPath, mimeType, bytes);
        }
      } else {
        console.warn(`⚠️  Supabase Storage upload falhou (${res.status}): ${errorText.slice(0, 180)}`);
        return dataUrl;
      }
    }

    if (!res.ok) {
      const retryErr = await res.text().catch(() => '');
      console.warn(`⚠️  Supabase Storage upload falhou após criar bucket (${res.status}): ${retryErr.slice(0, 180)}`);
      return dataUrl;
    }

    bucketEnsured = true;
    return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
  } catch (err: any) {
    console.warn('⚠️  Erro ao enviar imagem para Supabase Storage (usando fallback Base64):', err?.message || err);
    return dataUrl;
  }
}

export async function processProductImagesForStorage<
  T extends { imageUrl?: string; cutoutImageUrl?: string }
>(payload: T, productIdHint: string): Promise<T> {
  const copy: T = { ...payload };

  if (typeof copy.imageUrl === 'string') {
    validateSafeImageUrl(copy.imageUrl, 'imageUrl');
    if (copy.imageUrl.startsWith('data:')) {
      copy.imageUrl = await uploadDataUrlIfConfigured(copy.imageUrl, `${productIdHint}-main`);
    }
  }

  if (typeof copy.cutoutImageUrl === 'string') {
    validateSafeImageUrl(copy.cutoutImageUrl, 'cutoutImageUrl');
    if (copy.cutoutImageUrl.startsWith('data:')) {
      copy.cutoutImageUrl = await uploadDataUrlIfConfigured(copy.cutoutImageUrl, `${productIdHint}-cutout`);
    }
  }

  return copy;
}

function toSafeStorageKey(rawKey: string): string {
  const normalized = rawKey
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/^_+|_+$/g, '');
  return normalized.slice(0, 48) || 'item';
}

async function processImageRecordForStorage(
  record: Record<string, string> | undefined,
  prefixBase: string
): Promise<Record<string, string> | undefined> {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return undefined;
  }

  const next: Record<string, string> = {};
  for (const [key, rawUrl] of Object.entries(record)) {
    const cleanKey = key.trim();
    if (!cleanKey || typeof rawUrl !== 'string') continue;

    const validated = validateSafeImageUrl(rawUrl, `${prefixBase}.${cleanKey}`);
    if (!validated) continue;

    if (validated.startsWith('data:')) {
      const uploaded = await uploadDataUrlIfConfigured(
        validated,
        `${prefixBase}-${toSafeStorageKey(cleanKey)}`
      );
      if (uploaded) next[cleanKey] = uploaded;
    } else {
      next[cleanKey] = validated;
    }
  }

  return next;
}

export async function processStoreConfigImagesForStorage(
  payload: Partial<StoreConfig>
): Promise<Partial<StoreConfig>> {
  const copy: Partial<StoreConfig> = { ...payload };

  if (payload.categoryImages !== undefined) {
    copy.categoryImages = await processImageRecordForStorage(payload.categoryImages, 'cat');
  }

  if (typeof payload.weeklySpecialBannerBg === 'string') {
    const validated = validateSafeImageUrl(payload.weeklySpecialBannerBg, 'weeklySpecialBannerBg');
    if (validated && validated.startsWith('data:')) {
      copy.weeklySpecialBannerBg =
        (await uploadDataUrlIfConfigured(validated, 'weekly-banner')) || validated;
    } else {
      copy.weeklySpecialBannerBg = validated ?? '';
    }
  }

  if (payload.comboBanners !== undefined) {
    copy.comboBanners = await processImageRecordForStorage(payload.comboBanners, 'combo-banner');
  }

  return copy;
}
