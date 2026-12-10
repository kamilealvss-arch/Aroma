import {
  Product,
  SystemUser,
  Order,
  AuditLog,
  StockAlert,
  DailyDashboardMetrics,
  DaySalesSummary,
  ABCCurveItem,
  CustomerLoyaltyItem,
  Ingredient,
  StoreConfig,
} from '../../../shared/types/index.ts';

export type ProductMetadata = Omit<Product, 'imageUrl' | 'cutoutImageUrl'>;

let lastProductsEtag: string | null = null;
let lastServerProducts: Product[] | null = null;
let lastStoreConfigEtag: string | null = null;
let lastServerStoreConfig: StoreConfig | null = null;

const CURRENT_USER_STORAGE_KEY = 'aroma_current_user_id_v1';
const ADMIN_TOKEN_SESSION_KEY = 'aroma_admin_token_v1';

// Chaves legadas que mascaravam falhas do backend no localStorage (limpas automaticamente)
const LEGACY_MASK_KEYS = [
  'aroma_order_status_overrides_v1',
  'aroma_created_orders_v1',
  'aroma_created_ingredients_v1',
  'aroma_created_products_v1',
  'aroma_product_overrides_v1',
];

function clearLegacyLocalMasks(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    for (const key of LEGACY_MASK_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

clearLegacyLocalMasks();

export function getSavedActorUserId(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(CURRENT_USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setSavedActorUserId(userId: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, userId);
  } catch {
    // ignore
  }
}

export function getAdminAccessToken(): string | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    return sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setAdminAccessToken(token: string): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (token.trim()) {
      sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, token.trim());
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearAdminAccessToken(): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
  } catch {
    // ignore
  }
}

function buildAuthAndActorHeaders(extra?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const actorId = getSavedActorUserId();
  if (actorId) {
    headers['X-Actor-User-Id'] = actorId;
  }
  const adminToken = getAdminAccessToken();
  if (adminToken) {
    headers['X-Admin-Token'] = adminToken;
  }
  if (extra && typeof extra === 'object' && !Array.isArray(extra)) {
    Object.assign(headers, extra as Record<string, string>);
  }
  return headers;
}

function compressDataUrlIfLarge(
  dataUrl: string | undefined,
  preserveAlpha: boolean = false
): Promise<string | undefined> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return Promise.resolve(dataUrl);
  }
  if (dataUrl.length < 60 * 1024) {
    return Promise.resolve(dataUrl);
  }
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        let w = img.naturalWidth || img.width || 600;
        let h = img.naturalHeight || img.height || 600;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const mime = preserveAlpha ? 'image/webp' : 'image/jpeg';
        let compressed = canvas.toDataURL(mime, 0.78);
        if (preserveAlpha && !compressed.startsWith('data:image/webp')) {
          compressed = canvas.toDataURL('image/png');
        }
        resolve(compressed);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch {
      resolve(dataUrl);
    }
  });
}

async function compressProductPayload(data: Partial<Product>): Promise<Partial<Product>> {
  const copy = { ...data };
  if (copy.imageUrl && copy.imageUrl.startsWith('data:image/')) {
    const isTransparent =
      copy.imageUrl.startsWith('data:image/png') || copy.imageUrl.startsWith('data:image/webp');
    copy.imageUrl = await compressDataUrlIfLarge(copy.imageUrl, isTransparent);
  }
  if (copy.cutoutImageUrl && copy.cutoutImageUrl.startsWith('data:image/')) {
    copy.cutoutImageUrl = await compressDataUrlIfLarge(copy.cutoutImageUrl, true);
  }
  return copy;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: buildAuthAndActorHeaders(options?.headers),
  });

  if (!res.ok) {
    let errMsg = `Erro na requisição (${res.status})`;
    let errCode: string | undefined;
    try {
      const data = await res.json();
      if (data?.error) errMsg = data.error;
      if (data?.code) errCode = data.code;
    } catch {
      // Ignora erro de parse
    }
    if (res.status === 401 && errCode === 'ADMIN_AUTH_REQUIRED' && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('aroma-admin-auth-required'));
    }
    throw new Error(errMsg);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Usuários
  getUsers: () => request<SystemUser[]>('/api/users'),
  getCurrentUser: async (knownUsers?: SystemUser[]) => {
    const user = await request<SystemUser>('/api/currentUser');
    const savedId = getSavedActorUserId();
    if (savedId && savedId !== user.id && knownUsers && knownUsers.length > 0) {
      const found = knownUsers.find((u) => u.id === savedId);
      if (found) return found;
    }
    return user;
  },
  switchUser: async (userId: string) => {
    const user = await request<SystemUser>('/api/switchUser', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
    setSavedActorUserId(user.id);
    return user;
  },

  // Produtos (com cache ETag/304 para evitar transferência repetida de imagens)
  getProducts: async (includeInactive: boolean = false, forceRefresh: boolean = false) => {
    const extraHeaders: Record<string, string> = {};
    if (!forceRefresh && lastProductsEtag && lastServerProducts) {
      extraHeaders['If-None-Match'] = lastProductsEtag;
    }

    const res = await fetch('/api/products?includeInactive=true', {
      cache: 'no-cache',
      headers: buildAuthAndActorHeaders(extraHeaders),
    });

    if (res.status === 304 && lastServerProducts) {
      return includeInactive
        ? [...lastServerProducts]
        : lastServerProducts.filter((p) => p.status === 'ativo');
    }

    if (!res.ok) {
      let errMsg = `Erro na requisição (${res.status})`;
      try {
        const data = await res.json();
        if (data?.error) errMsg = data.error;
      } catch {
        // Ignora erro de parse
      }
      throw new Error(errMsg);
    }

    const serverProducts = (await res.json()) as Product[];
    const etag = res.headers.get('etag');
    if (etag) {
      lastProductsEtag = etag;
    }
    lastServerProducts = serverProducts;

    return includeInactive
      ? [...serverProducts]
      : serverProducts.filter((p) => p.status === 'ativo');
  },

  createProduct: async (data: Partial<Product>) => {
    lastProductsEtag = null;
    const compressedData = await compressProductPayload(data);
    return request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(compressedData),
    });
  },

  updateProduct: async (id: string, updates: Partial<Product>) => {
    lastProductsEtag = null;
    const compressedUpdates = await compressProductPayload(updates);
    return request<Product>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(compressedUpdates),
    });
  },

  // ⭐ Exclusão Lógica
  softDeleteProduct: async (id: string) => {
    lastProductsEtag = null;
    return request<{ message: string; product: Product }>(`/api/products/${id}`, {
      method: 'DELETE',
    });
  },

  restoreProduct: async (id: string) => {
    lastProductsEtag = null;
    return request<{ message: string; product: Product }>(`/api/products/${id}/restore`, {
      method: 'POST',
    });
  },

  // Estoque
  adjustStock: async (id: string, newStock: number, reason?: string) => {
    lastProductsEtag = null;
    return request<Product>(`/api/products/${id}/stock`, {
      method: 'POST',
      body: JSON.stringify({ newStock, reason }),
    });
  },

  getStockAlerts: () => request<StockAlert[]>('/api/stock/alerts'),

  // Ingredientes & Insumos
  getIngredients: () => request<Ingredient[]>('/api/ingredients'),

  createIngredient: (data: Omit<Ingredient, 'id' | 'updatedAt'>) =>
    request<Ingredient>('/api/ingredients', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  adjustIngredientStock: (id: string, newStock: number, reason?: string) =>
    request<Ingredient>(`/api/ingredients/${id}/stock`, {
      method: 'POST',
      body: JSON.stringify({ newStock, reason }),
    }),

  // Pedidos (sem fallback silencioso em localStorage: erros reais do servidor são exibidos)
  getOrders: () => request<Order[]>('/api/orders'),

  createOrder: (data: {
    customerName: string;
    customerPhone?: string;
    tableOrTakeaway: string;
    consumptionType?: Order['consumptionType'];
    notes?: string;
    paymentMethod: Order['paymentMethod'];
    items: Array<{
      productId: string;
      quantity: number;
      notes?: string;
      selectedSize?: string;
      selectedAddons?: string[];
      addons?: Array<{ name: string; price: number }>;
      unitPrice?: number;
    }>;
  }) =>
    request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateOrderStatus: (id: string, status: Order['status']) =>
    request<Order>(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Sincronização leve em tempo real (sem imagens)
  getLiveSync: () =>
    request<{
      orders: Order[];
      dashboard: {
        metrics: DailyDashboardMetrics;
        last7Days: DaySalesSummary[];
        alerts: StockAlert[];
        recentOrders: Order[];
      };
      productsMeta: ProductMetadata[];
      storeConfigUpdatedAt?: string;
    }>('/api/sync/live'),

  // Configurações visuais & categorias (com ETag / 304)
  getStoreConfig: async (forceRefresh: boolean = false): Promise<StoreConfig> => {
    const extraHeaders: Record<string, string> = {};
    if (!forceRefresh && lastStoreConfigEtag && lastServerStoreConfig) {
      extraHeaders['If-None-Match'] = lastStoreConfigEtag;
    }

    const res = await fetch('/api/store-config', {
      cache: 'no-cache',
      headers: buildAuthAndActorHeaders(extraHeaders),
    });

    if (res.status === 304 && lastServerStoreConfig) {
      return lastServerStoreConfig;
    }

    if (!res.ok) {
      let errMsg = `Erro na requisição (${res.status})`;
      try {
        const data = await res.json();
        if (data?.error) errMsg = data.error;
      } catch {
        // Ignora erro de parse
      }
      throw new Error(errMsg);
    }

    const serverConfig = (await res.json()) as StoreConfig;
    const etag = res.headers.get('etag');
    if (etag) {
      lastStoreConfigEtag = etag;
    }
    lastServerStoreConfig = serverConfig;
    return serverConfig;
  },

  updateStoreConfig: async (patch: Partial<StoreConfig>): Promise<StoreConfig> => {
    lastStoreConfigEtag = null;
    const updated = await request<StoreConfig>('/api/store-config', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    lastServerStoreConfig = updated;
    return updated;
  },

  // Dashboard
  getDashboardData: () =>
    request<{
      metrics: DailyDashboardMetrics;
      last7Days: DaySalesSummary[];
      alerts: StockAlert[];
      recentOrders: Order[];
    }>('/api/dashboard'),

  // Relatórios
  getSalesReport: (start?: string, end?: string) => {
    const params = new URLSearchParams();
    if (start) params.append('start', start);
    if (end) params.append('end', end);
    return request<{
      totalRevenue: number;
      totalCost: number;
      totalProfit: number;
      totalOrders: number;
      averageTicket: number;
      orders: Order[];
      itemsSoldSummary: Array<{
        productId: string;
        productName: string;
        quantity: number;
        totalRevenue: number;
        totalProfit: number;
      }>;
    }>(`/api/reports/sales?${params.toString()}`);
  },

  getABCCurveReport: () =>
    request<{
      items: ABCCurveItem[];
      classASummary: { count: number; revenue: number };
      classBSummary: { count: number; revenue: number };
      classCSummary: { count: number; revenue: number };
      totalRevenue: number;
    }>('/api/reports/abc-curve'),

  getCustomerReport: () => request<CustomerLoyaltyItem[]>('/api/reports/customers'),

  // Auditoria
  getAuditLogs: (type?: string, search?: string) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (search) params.append('search', search);
    return request<AuditLog[]>(`/api/audit-logs?${params.toString()}`);
  },

  resetDemo: async () => {
    lastProductsEtag = null;
    lastServerProducts = null;
    lastStoreConfigEtag = null;
    lastServerStoreConfig = null;
    clearLegacyLocalMasks();
    return request<{ message: string }>('/api/reset-demo', { method: 'POST' });
  },
};
