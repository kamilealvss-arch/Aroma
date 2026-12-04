import {
  Product,
  SystemUser,
  Order,
  OrderStatus,
  PaymentMethod,
  ConsumptionType,
  AuditLog,
  StockAlert,
  Ingredient,
} from '../../shared/types/index.ts';
import {
  initialProducts,
  initialUsers,
  generateSeedOrders,
  initialAuditLogs,
  initialIngredients,
} from './seedData.ts';
import {
  softDeleteProduct as buildSoftDeleteProduct,
  restoreProduct as buildRestoreProduct,
  updateProductWithAudit,
  checkStockAlerts,
  deductStockForOrder,
  restoreStockForCanceledOrder,
  createAuditLog,
  generateUniqueId,
} from '../../shared/logic/cafeRules.ts';
import { prisma, testDatabaseConnection, lastConnectionError } from './prisma.ts';
import { isSupabaseStorageConfigured } from '../services/storage.ts';

const CONNECTION_RETRY_COOLDOWN_MS = 10_000;
const USERS_TTL_MS = 120_000;
const INGREDIENTS_TTL_MS = 30_000;
const ORDERS_TTL_MS = 4_000;
const AUDIT_LOGS_TTL_MS = 10_000;
const PRODUCTS_META_TTL_MS = 15_000;
const PRODUCTS_FULL_TTL_MS = 45_000;

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'recebido',
  'preparando',
  'pronto',
  'entregue',
  'cancelado',
]);

const VALID_PAYMENT_METHODS = new Set<PaymentMethod>([
  'PIX',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Dinheiro',
]);

const VALID_CONSUMPTION_TYPES = new Set<ConsumptionType>([
  'MESA',
  'BALCAO',
  'LEVAR',
  'DELIVERY',
]);

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export type ProductMetadata = Omit<Product, 'imageUrl' | 'cutoutImageUrl'>;

function safeParseStringArray(raw: string | null | undefined): string[] | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === 'string');
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function assertFiniteNonNegative(value: unknown, fieldName: string): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(`Valor inválido para ${fieldName}: deve ser um número >= 0.`, 400);
  }
  return num;
}

function assertNonNegativeInteger(value: unknown, fieldName: string): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0 || num > 1_000_000) {
    throw new AppError(`Valor inválido para ${fieldName}: deve ser um número inteiro >= 0.`, 400);
  }
  return num;
}

function mapPrismaOrderToOrder(o: {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string | null;
  tableOrTakeaway: string;
  consumptionType: string;
  notes: string | null;
  totalAmount: number;
  totalCost: number;
  status: string;
  paymentMethod: string;
  stockDeducted: boolean;
  createdAt: Date;
  updatedAt: Date;
  startedPreparingAt: Date | null;
  readyAt: Date | null;
  deliveredAt: Date | null;
  items: Array<{
    productId: string;
    productName: string;
    selectedSize: string | null;
    selectedAddons: string | null;
    unitPrice: number;
    costPrice: number;
    quantity: number;
    subtotal: number;
    notes: string | null;
  }>;
}): Order {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone || undefined,
    tableOrTakeaway: o.tableOrTakeaway,
    consumptionType: o.consumptionType as ConsumptionType,
    notes: o.notes || undefined,
    totalAmount: o.totalAmount,
    totalCost: o.totalCost,
    status: o.status as OrderStatus,
    paymentMethod: o.paymentMethod as PaymentMethod,
    stockDeducted: o.stockDeducted,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    startedPreparingAt: o.startedPreparingAt?.toISOString(),
    readyAt: o.readyAt?.toISOString(),
    deliveredAt: o.deliveredAt?.toISOString(),
    items: o.items.map((it) => ({
      productId: it.productId,
      productName: it.productName,
      selectedSize: it.selectedSize || undefined,
      selectedAddons: safeParseStringArray(it.selectedAddons),
      unitPrice: it.unitPrice,
      costPrice: it.costPrice,
      quantity: it.quantity,
      subtotal: it.subtotal,
      notes: it.notes || undefined,
    })),
  };
}

function toAuditPrismaData(log: AuditLog) {
  return {
    id: log.id,
    timestamp: new Date(log.timestamp),
    userId: log.userId,
    userName: log.userName,
    userRole: log.userRole,
    actionType: log.actionType,
    targetEntity: log.targetEntity,
    targetId: log.targetId ?? null,
    details: log.details,
    oldValue: log.oldValue !== undefined && log.oldValue !== null ? String(log.oldValue) : null,
    newValue: log.newValue !== undefined && log.newValue !== null ? String(log.newValue) : null,
  };
}

class DatabaseStore {
  private products: Product[] = [];
  private ingredients: Ingredient[] = [];
  private orders: Order[] = [];
  private auditLogs: AuditLog[] = [];
  private users: SystemUser[] = [];
  private nextOrderNumber: number = 2000;
  private isPostgresConnected: boolean = false;
  private lastConnectionFailAt: number = 0;
  private connectionCheckPromise: Promise<boolean> | null = null;

  private lastUsersSync: number = 0;
  private lastIngredientsSync: number = 0;
  private lastOrdersSync: number = 0;
  private lastAuditLogsSync: number = 0;
  private lastProductsMetaSync: number = 0;
  private lastProductsFullSync: number = 0;
  private productsFullLoaded: boolean = false;
  private dbProductsVersionKey: string = '';

  private usersSyncPromise: Promise<void> | null = null;
  private ingredientsSyncPromise: Promise<void> | null = null;
  private ordersSyncPromise: Promise<void> | null = null;
  private auditLogsSyncPromise: Promise<void> | null = null;
  private productsMetaSyncPromise: Promise<void> | null = null;
  private productsFullSyncPromise: Promise<void> | null = null;

  public lastDbError: string | null = null;

  constructor() {
    this.loadSeedIntoMemory();
  }

  public usesPostgres(): boolean {
    return Boolean(process.env.DATABASE_URL?.trim());
  }

  public async ensurePostgresConnection(): Promise<boolean> {
    if (!this.usesPostgres()) {
      this.isPostgresConnected = false;
      return false;
    }

    if (this.isPostgresConnected) {
      return true;
    }

    if (
      this.lastConnectionFailAt > 0 &&
      Date.now() - this.lastConnectionFailAt < CONNECTION_RETRY_COOLDOWN_MS
    ) {
      return false;
    }

    if (this.connectionCheckPromise) {
      return this.connectionCheckPromise;
    }

    this.connectionCheckPromise = (async () => {
      try {
        const connected = await testDatabaseConnection();
        this.isPostgresConnected = connected;
        if (connected) {
          this.lastDbError = null;
          this.lastConnectionFailAt = 0;
          console.log('🐘 PostgreSQL: Conectado com sucesso via Prisma!');
        } else {
          this.lastConnectionFailAt = Date.now();
          this.lastDbError = lastConnectionError;
          console.error('❌ PostgreSQL: Falha na conexão:', lastConnectionError);
        }
        return connected;
      } finally {
        this.connectionCheckPromise = null;
      }
    })();

    return this.connectionCheckPromise;
  }

  private async requirePostgresIfConfigured(): Promise<boolean> {
    if (!this.usesPostgres()) {
      return false;
    }
    const connected = await this.ensurePostgresConnection();
    if (!connected) {
      throw new AppError(
        'Banco de dados PostgreSQL indisponível no momento. Verifique DATABASE_URL e a conexão com o Supabase.',
        503
      );
    }
    return true;
  }

  public async getHealthStatus(includeDetails: boolean = false) {
    const configured = this.usesPostgres();
    const connected = configured ? await this.ensurePostgresConnection() : false;
    let postgresProductCount: number | null = null;
    let postgresOrderCount: number | null = null;

    if (connected) {
      try {
        [postgresProductCount, postgresOrderCount] = await Promise.all([
          prisma.product.count(),
          prisma.order.count(),
        ]);
      } catch (err: any) {
        this.lastDbError = err?.message || String(err);
        this.isPostgresConnected = false;
      }
    }

    const base = {
      status: !configured || this.isPostgresConnected ? 'ok' : 'degraded',
      database: configured
        ? this.isPostgresConnected
          ? 'connected'
          : 'disconnected'
        : 'memory_mode',
    };

    if (!includeDetails) {
      return base;
    }

    return {
      ...base,
      postgresConnected: this.isPostgresConnected,
      hasDatabaseUrl: configured,
      hasDirectUrl: Boolean(process.env.DIRECT_URL),
      storageConfigured: isSupabaseStorageConfigured(),
      productsInMemory: this.products.length,
      productsInPostgres: postgresProductCount,
      ordersInPostgres: postgresOrderCount,
      lastDbError: this.lastDbError || lastConnectionError,
    };
  }

  // ==================== SINCRONIZAÇÃO POSTGRES ====================
  public async syncUsers(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (!force && this.lastUsersSync > 0 && Date.now() - this.lastUsersSync < USERS_TTL_MS) {
      return;
    }
    if (this.usersSyncPromise) {
      await this.usersSyncPromise;
      if (!force) return;
    }

    this.usersSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();
        const dbUsers = await prisma.user.findMany();
        if (dbUsers.length > 0) {
          this.users = dbUsers.map((u) => ({
            id: u.id,
            name: u.name,
            role: u.role as SystemUser['role'],
            email: u.email,
            avatarColor: u.avatarColor,
          }));
        }
        this.lastUsersSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('usuários', err);
        throw err instanceof AppError ? err : new AppError('Erro ao carregar usuários do banco de dados.', 503);
      } finally {
        this.usersSyncPromise = null;
      }
    })();

    await this.usersSyncPromise;
  }

  public async syncIngredients(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (
      !force &&
      this.lastIngredientsSync > 0 &&
      Date.now() - this.lastIngredientsSync < INGREDIENTS_TTL_MS
    ) {
      return;
    }
    if (this.ingredientsSyncPromise) {
      await this.ingredientsSyncPromise;
      if (!force) return;
    }

    this.ingredientsSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();
        const dbIngredients = await prisma.ingredient.findMany({
          orderBy: { name: 'asc' },
        });
        this.ingredients = dbIngredients.map((i) => ({
          id: i.id,
          name: i.name,
          category: i.category as Ingredient['category'],
          currentStock: i.currentStock,
          unit: i.unit as Ingredient['unit'],
          minStockThreshold: i.minStockThreshold,
          costPerUnit: i.costPerUnit,
          supplier: i.supplier || undefined,
          isAddonIngredient: i.isAddonIngredient,
          updatedAt: i.updatedAt.toISOString(),
        }));
        this.lastIngredientsSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('insumos', err);
        throw err instanceof AppError ? err : new AppError('Erro ao carregar insumos do banco de dados.', 503);
      } finally {
        this.ingredientsSyncPromise = null;
      }
    })();

    await this.ingredientsSyncPromise;
  }

  public async syncOrders(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (!force && this.lastOrdersSync > 0 && Date.now() - this.lastOrdersSync < ORDERS_TTL_MS) {
      return;
    }
    if (this.ordersSyncPromise) {
      await this.ordersSyncPromise;
      if (!force) return;
    }

    this.ordersSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();
        const dbOrders = await prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: 'desc' },
          take: 1000,
        });
        // Sempre substitui os pedidos em memória quando conectado ao Postgres (mesmo se 0),
        // evitando exibir pedidos "fantasma" do seed local que não existem no banco.
        this.orders = dbOrders.map(mapPrismaOrderToOrder);
        this.nextOrderNumber =
          this.orders.length > 0
            ? Math.max(2000, ...this.orders.map((o) => o.orderNumber + 1))
            : 2000;
        this.lastOrdersSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('pedidos', err);
        throw err instanceof AppError ? err : new AppError('Erro ao carregar pedidos do banco de dados.', 503);
      } finally {
        this.ordersSyncPromise = null;
      }
    })();

    await this.ordersSyncPromise;
  }

  /**
   * Busca todos os pedidos entregues sem limite fixo de 200/1000 para relatórios históricos precisos.
   */
  public async getOrdersForReports(): Promise<Order[]> {
    if (!this.usesPostgres()) {
      return this.getOrders();
    }
    try {
      await this.requirePostgresIfConfigured();
      const dbOrders = await prisma.order.findMany({
        where: { status: 'entregue' },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      });
      this.lastDbError = null;
      return dbOrders.map(mapPrismaOrderToOrder);
    } catch (err: any) {
      this.handleSyncError('relatórios', err);
      throw err instanceof AppError ? err : new AppError('Erro ao gerar relatório a partir do banco de dados.', 503);
    }
  }

  public async syncAuditLogs(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (
      !force &&
      this.lastAuditLogsSync > 0 &&
      Date.now() - this.lastAuditLogsSync < AUDIT_LOGS_TTL_MS
    ) {
      return;
    }
    if (this.auditLogsSyncPromise) {
      await this.auditLogsSyncPromise;
      if (!force) return;
    }

    this.auditLogsSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();
        const dbAuditLogs = await prisma.auditLog.findMany({
          orderBy: { timestamp: 'desc' },
          take: 500,
        });
        this.auditLogs = dbAuditLogs.map((a) => ({
          id: a.id,
          timestamp: a.timestamp.toISOString(),
          userId: a.userId,
          userName: a.userName,
          userRole: a.userRole as SystemUser['role'],
          actionType: a.actionType as AuditLog['actionType'],
          targetEntity: a.targetEntity as AuditLog['targetEntity'],
          targetId: a.targetId || undefined,
          details: a.details,
          oldValue: a.oldValue ?? undefined,
          newValue: a.newValue ?? undefined,
        }));
        this.lastAuditLogsSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('auditoria', err);
        throw err instanceof AppError ? err : new AppError('Erro ao carregar trilha de auditoria.', 503);
      } finally {
        this.auditLogsSyncPromise = null;
      }
    })();

    await this.auditLogsSyncPromise;
  }

  public async syncProductsMetadata(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (
      !force &&
      this.lastProductsMetaSync > 0 &&
      Date.now() - this.lastProductsMetaSync < PRODUCTS_META_TTL_MS
    ) {
      return;
    }
    if (this.productsMetaSyncPromise) {
      await this.productsMetaSyncPromise;
      if (!force) return;
    }

    this.productsMetaSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();
        const dbProducts = await prisma.product.findMany({
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            costPrice: true,
            category: true,
            subcategory: true,
            stockQuantity: true,
            minStockThreshold: true,
            status: true,
            hasSizes: true,
            hasAddons: true,
            createdAt: true,
            updatedAt: true,
            sizes: true,
            addons: true,
          },
          orderBy: { createdAt: 'desc' },
        });

        const existingMap = new Map(this.products.map((ep) => [ep.id, ep]));
        this.products = dbProducts.map((p) => {
          const existingInMem = existingMap.get(p.id);
          return {
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            costPrice: p.costPrice,
            category: p.category as Product['category'],
            subcategory: p.subcategory || undefined,
            imageUrl: existingInMem?.imageUrl ?? '',
            cutoutImageUrl: existingInMem?.cutoutImageUrl,
            stockQuantity: p.stockQuantity,
            minStockThreshold: p.minStockThreshold,
            status: p.status as Product['status'],
            hasSizes: p.hasSizes,
            hasAddons: p.hasAddons,
            sizes: p.sizes.map((s) => ({
              name: s.name,
              price: s.price,
              costPrice: s.costPrice || undefined,
            })),
            addons: p.addons.map((a) => ({ id: a.id, name: a.name, price: a.price })),
            isCombo: existingInMem?.isCombo,
            comboItems: existingInMem?.comboItems,
            originalComboPrice: existingInMem?.originalComboPrice,
            discountPercentage: existingInMem?.discountPercentage,
            isWeeklySpecial: existingInMem?.isWeeklySpecial,
            createdAt: p.createdAt.toISOString(),
            updatedAt: p.updatedAt.toISOString(),
          };
        });

        this.lastProductsMetaSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('metadados de produtos', err);
        throw err instanceof AppError ? err : new AppError('Erro ao sincronizar produtos do banco de dados.', 503);
      } finally {
        this.productsMetaSyncPromise = null;
      }
    })();

    await this.productsMetaSyncPromise;
  }

  public async syncProductsFull(force: boolean = false): Promise<void> {
    if (!this.usesPostgres()) return;
    if (
      !force &&
      this.productsFullLoaded &&
      this.lastProductsFullSync > 0 &&
      Date.now() - this.lastProductsFullSync < PRODUCTS_FULL_TTL_MS
    ) {
      return;
    }
    if (this.productsFullSyncPromise) {
      await this.productsFullSyncPromise;
      if (!force) return;
    }

    this.productsFullSyncPromise = (async () => {
      try {
        await this.requirePostgresIfConfigured();

        const agg = await prisma.product.aggregate({
          _count: { _all: true },
          _max: { updatedAt: true },
        });
        const dbVersion = `${agg._count._all}:${agg._max.updatedAt ? agg._max.updatedAt.toISOString() : 'none'}`;

        if (!force && this.productsFullLoaded && dbVersion === this.dbProductsVersionKey) {
          this.lastProductsFullSync = Date.now();
          this.lastDbError = null;
          return;
        }

        const dbProducts = await prisma.product.findMany({
          include: { sizes: true, addons: true },
          orderBy: { createdAt: 'desc' },
        });

        const existingMap = new Map(this.products.map((ep) => [ep.id, ep]));
        this.products = dbProducts.map((p) => {
          const existingInMem = existingMap.get(p.id);
          return {
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            costPrice: p.costPrice,
            category: p.category as Product['category'],
            subcategory: p.subcategory || undefined,
            imageUrl: p.imageUrl,
            cutoutImageUrl: p.cutoutImageUrl || undefined,
            stockQuantity: p.stockQuantity,
            minStockThreshold: p.minStockThreshold,
            status: p.status as Product['status'],
            hasSizes: p.hasSizes,
            hasAddons: p.hasAddons,
            sizes: p.sizes.map((s) => ({
              name: s.name,
              price: s.price,
              costPrice: s.costPrice || undefined,
            })),
            addons: p.addons.map((a) => ({ id: a.id, name: a.name, price: a.price })),
            isCombo: existingInMem?.isCombo,
            comboItems: existingInMem?.comboItems,
            originalComboPrice: existingInMem?.originalComboPrice,
            discountPercentage: existingInMem?.discountPercentage,
            isWeeklySpecial: existingInMem?.isWeeklySpecial,
            createdAt: p.createdAt.toISOString(),
            updatedAt: p.updatedAt.toISOString(),
          };
        });

        this.productsFullLoaded = true;
        this.dbProductsVersionKey = dbVersion;
        this.lastProductsFullSync = Date.now();
        this.lastProductsMetaSync = Date.now();
        this.lastDbError = null;
      } catch (err: any) {
        this.handleSyncError('produtos', err);
        throw err instanceof AppError ? err : new AppError('Erro ao carregar catálogo de produtos.', 503);
      } finally {
        this.productsFullSyncPromise = null;
      }
    })();

    await this.productsFullSyncPromise;
  }

  private handleSyncError(domain: string, err: any): void {
    this.lastDbError = err?.message || String(err);
    this.isPostgresConnected = false;
    this.lastConnectionFailAt = Date.now();
    console.error(`❌ Falha ao sincronizar ${domain} no PostgreSQL:`, err?.message || err);
  }

  private invalidateProductsCache(): void {
    this.dbProductsVersionKey = '';
    this.lastProductsMetaSync = 0;
    this.lastProductsFullSync = 0;
  }

  private loadSeedIntoMemory(): void {
    this.products = JSON.parse(JSON.stringify(initialProducts));
    this.ingredients = JSON.parse(JSON.stringify(initialIngredients));
    this.users = JSON.parse(JSON.stringify(initialUsers));
    this.orders = generateSeedOrders();
    this.auditLogs = JSON.parse(JSON.stringify(initialAuditLogs));
    this.nextOrderNumber = 2000 + this.orders.length;

    this.lastUsersSync = 0;
    this.lastIngredientsSync = 0;
    this.lastOrdersSync = 0;
    this.lastAuditLogsSync = 0;
    this.lastProductsMetaSync = 0;
    this.lastProductsFullSync = 0;
    this.productsFullLoaded = false;
    this.dbProductsVersionKey = '';
  }

  public resetToDefaults(): void {
    if (this.usesPostgres() && process.env.ALLOW_DEMO_RESET !== 'true') {
      throw new AppError(
        'Reset de demonstração está desabilitado quando conectado ao PostgreSQL em produção.',
        403
      );
    }
    this.loadSeedIntoMemory();
  }

  // ===================== USUÁRIOS (POR REQUISIÇÃO, SEM SINGLETON GLOBAL) =====================
  public getUsers(): SystemUser[] {
    return [...this.users];
  }

  public resolveActor(actorUserId?: string, strict: boolean = false): SystemUser {
    if (actorUserId) {
      const found = this.users.find((u) => u.id === actorUserId);
      if (found) return found;
      if (strict) {
        throw new AppError('Usuário informado não encontrado ou não autorizado.', 403);
      }
    }
    return this.users.find((u) => u.id === 'usr_admin') || this.users[0];
  }

  public getUserById(userId: string): SystemUser {
    const user = this.users.find((u) => u.id === userId);
    if (!user) throw new AppError('Usuário não encontrado.', 404);
    return user;
  }

  // ===================== PRODUTOS =====================
  public getProducts(includeInactive: boolean = false): Product[] {
    if (includeInactive) {
      return [...this.products];
    }
    return this.products.filter((p) => p.status === 'ativo');
  }

  public getProductsMeta(includeInactive: boolean = true): ProductMetadata[] {
    const list = includeInactive
      ? this.products
      : this.products.filter((p) => p.status === 'ativo');
    return list.map(({ imageUrl: _img, cutoutImageUrl: _cutout, ...rest }) => rest);
  }

  public getProductsEtag(includeInactive: boolean): string {
    const list = includeInactive
      ? this.products
      : this.products.filter((p) => p.status === 'ativo');
    let maxUpdatedAt = '0';
    for (const p of list) {
      if (p.updatedAt && p.updatedAt > maxUpdatedAt) {
        maxUpdatedAt = p.updatedAt;
      }
    }
    return `W/"products-${list.length}-${maxUpdatedAt}-${includeInactive ? 'all' : 'active'}"`;
  }

  public getProductById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  public async createProduct(
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
      id?: string;
      status?: Product['status'];
    },
    actor: SystemUser
  ): Promise<Product> {
    const name = String(data.name || '').trim();
    if (!name || name.length > 140) {
      throw new AppError('Nome do produto é obrigatório (máximo 140 caracteres).', 400);
    }

    const price = assertFiniteNonNegative(data.price, 'preço');
    const costPrice =
      data.costPrice !== undefined
        ? assertFiniteNonNegative(data.costPrice, 'custo')
        : Number((price * 0.4).toFixed(2));
    const stockQuantity = assertNonNegativeInteger(
      data.stockQuantity !== undefined ? data.stockQuantity : 50,
      'estoque inicial'
    );
    const minStockThreshold = assertNonNegativeInteger(
      data.minStockThreshold !== undefined ? data.minStockThreshold : 5,
      'estoque mínimo'
    );
    const status: Product['status'] = data.status === 'inativo' ? 'inativo' : 'ativo';

    const validatedSizes = Array.isArray(data.sizes)
      ? data.sizes.map((s) => ({
          name: String(s.name || '').trim().slice(0, 60),
          price: assertFiniteNonNegative(s.price, `preço do tamanho "${s.name}"`),
          costPrice:
            s.costPrice !== undefined
              ? assertFiniteNonNegative(s.costPrice, `custo do tamanho "${s.name}"`)
              : undefined,
        }))
      : undefined;

    const validatedAddons = Array.isArray(data.addons)
      ? data.addons.map((a) => ({
          id: a.id || generateUniqueId('addon'),
          name: String(a.name || '').trim().slice(0, 80),
          price: assertFiniteNonNegative(a.price, `preço do adicional "${a.name}"`),
        }))
      : undefined;

    const id = data.id ? String(data.id).trim().slice(0, 80) : generateUniqueId('prod');
    const now = new Date().toISOString();

    const newProduct: Product = {
      id,
      name,
      description: String(data.description || '').trim().slice(0, 1000),
      price,
      costPrice,
      category: String(data.category || 'Cafés Especiais').trim().slice(0, 80),
      subcategory: data.subcategory ? String(data.subcategory).trim().slice(0, 80) : undefined,
      imageUrl:
        data.imageUrl ||
        'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600',
      cutoutImageUrl: data.cutoutImageUrl || undefined,
      stockQuantity,
      minStockThreshold,
      status,
      hasSizes: Boolean(data.hasSizes && validatedSizes && validatedSizes.length > 0),
      sizes: validatedSizes,
      hasAddons: Boolean(data.hasAddons && validatedAddons && validatedAddons.length > 0),
      addons: validatedAddons,
      isCombo: Boolean(data.isCombo),
      comboItems: data.comboItems,
      originalComboPrice: data.originalComboPrice ? Number(data.originalComboPrice) : undefined,
      discountPercentage: data.discountPercentage ? Number(data.discountPercentage) : undefined,
      isWeeklySpecial: Boolean(data.isWeeklySpecial),
      createdAt: now,
      updatedAt: now,
    };

    const log = createAuditLog(
      actor,
      'NOVO_PRODUTO',
      'Produto',
      `Novo produto "${newProduct.name}" cadastrado por ${actor.name} (${actor.role}) com preço R$ ${newProduct.price.toFixed(2)} e estoque inicial de ${newProduct.stockQuantity} un.`,
      newProduct.id,
      null,
      newProduct.price
    );

    if (await this.requirePostgresIfConfigured()) {
      await prisma.$transaction(async (tx) => {
        await tx.product.create({
          select: { id: true },
          data: {
            id: newProduct.id,
            name: newProduct.name,
            description: newProduct.description,
            price: newProduct.price,
            costPrice: newProduct.costPrice,
            category: newProduct.category,
            subcategory: newProduct.subcategory ?? null,
            imageUrl: newProduct.imageUrl,
            cutoutImageUrl: newProduct.cutoutImageUrl ?? null,
            stockQuantity: newProduct.stockQuantity,
            minStockThreshold: newProduct.minStockThreshold,
            status: newProduct.status,
            hasSizes: Boolean(newProduct.hasSizes),
            hasAddons: Boolean(newProduct.hasAddons),
            sizes:
              validatedSizes && validatedSizes.length > 0
                ? {
                    create: validatedSizes.map((s) => ({
                      name: s.name,
                      price: s.price,
                      costPrice: s.costPrice ?? null,
                    })),
                  }
                : undefined,
            addons:
              validatedAddons && validatedAddons.length > 0
                ? {
                    create: validatedAddons.map((a) => ({
                      id: a.id,
                      name: a.name,
                      price: a.price,
                    })),
                  }
                : undefined,
          },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(log),
        });
      });
    }

    if (newProduct.isWeeklySpecial) {
      this.products.forEach((p) => {
        p.isWeeklySpecial = false;
      });
    }
    this.products = [newProduct, ...this.products.filter((p) => p.id !== newProduct.id)];
    this.auditLogs.unshift(log);
    this.invalidateProductsCache();
    this.lastAuditLogsSync = 0;

    return newProduct;
  }

  public async updateProduct(
    id: string,
    updates: Partial<Product>,
    actor: SystemUser
  ): Promise<Product> {
    if (updates.price !== undefined) {
      updates = { ...updates, price: assertFiniteNonNegative(updates.price, 'preço') };
    }
    if (updates.costPrice !== undefined) {
      updates = { ...updates, costPrice: assertFiniteNonNegative(updates.costPrice, 'custo') };
    }
    if (updates.stockQuantity !== undefined) {
      updates = {
        ...updates,
        stockQuantity: assertNonNegativeInteger(updates.stockQuantity, 'estoque'),
      };
    }
    if (updates.minStockThreshold !== undefined) {
      updates = {
        ...updates,
        minStockThreshold: assertNonNegativeInteger(updates.minStockThreshold, 'estoque mínimo'),
      };
    }
    if (updates.name !== undefined) {
      const trimmed = String(updates.name).trim();
      if (!trimmed || trimmed.length > 140) {
        throw new AppError('Nome do produto inválido (1 a 140 caracteres).', 400);
      }
      updates = { ...updates, name: trimmed };
    }
    if (updates.sizes !== undefined) {
      if (!Array.isArray(updates.sizes)) {
        throw new AppError('Campo sizes deve ser uma lista.', 400);
      }
      updates = {
        ...updates,
        sizes: updates.sizes.map((s) => ({
          name: String(s.name || '').trim().slice(0, 60),
          price: assertFiniteNonNegative(s.price, `preço do tamanho "${s.name}"`),
          costPrice:
            s.costPrice !== undefined
              ? assertFiniteNonNegative(s.costPrice, `custo do tamanho "${s.name}"`)
              : undefined,
        })),
      };
    }
    if (updates.addons !== undefined) {
      if (!Array.isArray(updates.addons)) {
        throw new AppError('Campo addons deve ser uma lista.', 400);
      }
      updates = {
        ...updates,
        addons: updates.addons.map((a) => ({
          id: a.id || generateUniqueId('addon'),
          name: String(a.name || '').trim().slice(0, 80),
          price: assertFiniteNonNegative(a.price, `preço do adicional "${a.name}"`),
        })),
      };
    }

    const usePg = await this.requirePostgresIfConfigured();
    let existing = this.getProductById(id);

    if (usePg && !existing) {
      await this.syncProductsFull(true);
      existing = this.getProductById(id);
    }
    if (!existing) throw new AppError('Produto não encontrado.', 404);

    const { updatedProduct, auditLogs } = updateProductWithAudit(existing, updates, actor);

    if (usePg) {
      await prisma.$transaction(async (tx) => {
        const updateData: {
          name: string;
          description: string;
          price: number;
          costPrice: number;
          category: string;
          subcategory?: string | null;
          imageUrl?: string;
          cutoutImageUrl?: string | null;
          stockQuantity: number;
          minStockThreshold: number;
          status: string;
          hasSizes: boolean;
          hasAddons: boolean;
        } = {
          name: updatedProduct.name,
          description: updatedProduct.description,
          price: updatedProduct.price,
          costPrice: updatedProduct.costPrice,
          category: updatedProduct.category,
          stockQuantity: updatedProduct.stockQuantity,
          minStockThreshold: updatedProduct.minStockThreshold,
          status: updatedProduct.status,
          hasSizes: Boolean(updatedProduct.hasSizes),
          hasAddons: Boolean(updatedProduct.hasAddons),
        };

        if (updates.subcategory !== undefined) {
          updateData.subcategory = updatedProduct.subcategory || null;
        }
        if (updates.imageUrl !== undefined) {
          updateData.imageUrl = updatedProduct.imageUrl;
        }
        if (updates.cutoutImageUrl !== undefined) {
          updateData.cutoutImageUrl = updatedProduct.cutoutImageUrl || null;
        }

        await tx.product.update({
          where: { id: updatedProduct.id },
          select: { id: true },
          data: updateData,
        });

        // Persiste alterações em tamanhos e adicionais no PostgreSQL
        if (updates.sizes !== undefined) {
          await tx.productSize.deleteMany({ where: { productId: updatedProduct.id } });
          if (updates.sizes.length > 0) {
            await tx.productSize.createMany({
              data: updates.sizes.map((s) => ({
                productId: updatedProduct.id,
                name: s.name,
                price: s.price,
                costPrice: s.costPrice ?? null,
              })),
            });
          }
        }

        if (updates.addons !== undefined) {
          await tx.productAddon.deleteMany({ where: { productId: updatedProduct.id } });
          if (updates.addons.length > 0) {
            await tx.productAddon.createMany({
              data: updates.addons.map((a) => ({
                id: a.id || generateUniqueId('addon'),
                productId: updatedProduct.id,
                name: a.name,
                price: a.price,
              })),
            });
          }
        }

        if (auditLogs.length > 0) {
          await tx.auditLog.createMany({
            data: auditLogs.map(toAuditPrismaData),
          });
        }
      });
    }

    if (updates.isWeeklySpecial === true) {
      this.products.forEach((p) => {
        if (p.id !== id) p.isWeeklySpecial = false;
      });
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index >= 0) {
      this.products[index] = updatedProduct;
    }
    for (const log of auditLogs) {
      this.auditLogs.unshift(log);
    }
    this.invalidateProductsCache();
    this.lastAuditLogsSync = 0;

    return updatedProduct;
  }

  public async softDeleteProduct(id: string, actor: SystemUser): Promise<Product> {
    const usePg = await this.requirePostgresIfConfigured();
    let product = this.getProductById(id);
    if (usePg && !product) {
      await this.syncProductsMetadata(true);
      product = this.getProductById(id);
    }
    if (!product) throw new AppError('Produto não encontrado.', 404);

    const { updatedProduct, auditLog } = buildSoftDeleteProduct(product, actor);

    if (usePg) {
      await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: updatedProduct.id },
          select: { id: true },
          data: { status: 'inativo' },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(auditLog),
        });
      });
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index >= 0) this.products[index] = updatedProduct;
    this.auditLogs.unshift(auditLog);
    this.invalidateProductsCache();
    this.lastAuditLogsSync = 0;

    return updatedProduct;
  }

  public async restoreProduct(id: string, actor: SystemUser): Promise<Product> {
    const usePg = await this.requirePostgresIfConfigured();
    let product = this.getProductById(id);
    if (usePg && !product) {
      await this.syncProductsMetadata(true);
      product = this.getProductById(id);
    }
    if (!product) throw new AppError('Produto não encontrado.', 404);

    const { updatedProduct, auditLog } = buildRestoreProduct(product, actor);

    if (usePg) {
      await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: updatedProduct.id },
          select: { id: true },
          data: { status: 'ativo' },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(auditLog),
        });
      });
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index >= 0) this.products[index] = updatedProduct;
    this.auditLogs.unshift(auditLog);
    this.invalidateProductsCache();
    this.lastAuditLogsSync = 0;

    return updatedProduct;
  }

  // ===================== ESTOQUE =====================
  public async adjustStock(
    id: string,
    newStockRaw: unknown,
    reason: string | undefined,
    actor: SystemUser
  ): Promise<Product> {
    const newStock = assertNonNegativeInteger(newStockRaw, 'novo estoque');
    const usePg = await this.requirePostgresIfConfigured();
    let product = this.getProductById(id);
    if (usePg && !product) {
      await this.syncProductsMetadata(true);
      product = this.getProductById(id);
    }
    if (!product) throw new AppError('Produto não encontrado.', 404);

    const oldStock = product.stockQuantity;
    const diff = newStock - oldStock;
    const sign = diff > 0 ? `+${diff}` : `${diff}`;
    const safeReason = reason ? String(reason).trim().slice(0, 200) : undefined;
    const reasonText = safeReason ? ` Motivo: "${safeReason}".` : '';

    const auditLog = createAuditLog(
      actor,
      'ESTOQUE_AJUSTADO',
      'Estoque',
      `Estoque de "${product.name}" alterado de ${oldStock} para ${newStock} un. (${sign} un.) pelo usuário ${actor.name} (${actor.role}).${reasonText}`,
      product.id,
      oldStock,
      newStock
    );

    if (usePg) {
      await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: product!.id },
          select: { id: true },
          data: { stockQuantity: newStock },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(auditLog),
        });
      });
    }

    product.stockQuantity = newStock;
    product.updatedAt = new Date().toISOString();
    this.auditLogs.unshift(auditLog);
    this.invalidateProductsCache();
    this.lastAuditLogsSync = 0;

    return { ...product };
  }

  public getStockAlerts(): StockAlert[] {
    return checkStockAlerts(this.products);
  }

  // ===================== INGREDIENTES E MATÉRIAS-PRIMAS =====================
  public getIngredients(): Ingredient[] {
    return [...this.ingredients];
  }

  public getIngredientById(id: string): Ingredient | undefined {
    return this.ingredients.find((ing) => ing.id === id);
  }

  public async adjustIngredientStock(
    id: string,
    newStockRaw: unknown,
    reason: string | undefined,
    actor: SystemUser
  ): Promise<Ingredient> {
    const newStock = assertFiniteNonNegative(newStockRaw, 'novo estoque do insumo');
    const usePg = await this.requirePostgresIfConfigured();
    let ingredient = this.getIngredientById(id);
    if (usePg && !ingredient) {
      await this.syncIngredients(true);
      ingredient = this.getIngredientById(id);
    }
    if (!ingredient) throw new AppError('Ingrediente não encontrado.', 404);

    const oldStock = ingredient.currentStock;
    const diff = Number((newStock - oldStock).toFixed(2));
    const sign = diff > 0 ? `+${diff}` : `${diff}`;
    const safeReason = reason ? String(reason).trim().slice(0, 200) : undefined;
    const reasonText = safeReason ? ` Motivo: "${safeReason}".` : '';

    const auditLog = createAuditLog(
      actor,
      'ESTOQUE_AJUSTADO',
      'Estoque',
      `Estoque do insumo "${ingredient.name}" alterado de ${oldStock} ${ingredient.unit} para ${newStock} ${ingredient.unit} (${sign} ${ingredient.unit}) pelo usuário ${actor.name} (${actor.role}).${reasonText}`,
      ingredient.id,
      oldStock,
      newStock
    );

    if (usePg) {
      await prisma.$transaction(async (tx) => {
        await tx.ingredient.update({
          where: { id: ingredient!.id },
          select: { id: true },
          data: { currentStock: newStock },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(auditLog),
        });
      });
    }

    ingredient.currentStock = newStock;
    ingredient.updatedAt = new Date().toISOString();
    this.auditLogs.unshift(auditLog);
    this.lastIngredientsSync = 0;
    this.lastAuditLogsSync = 0;

    return { ...ingredient };
  }

  public async createIngredient(
    data: Omit<Ingredient, 'id' | 'updatedAt'>,
    actor: SystemUser
  ): Promise<Ingredient> {
    const name = String(data.name || '').trim();
    if (!name || name.length > 120) {
      throw new AppError('Nome do insumo ou matéria-prima é obrigatório (máx. 120 caracteres).', 400);
    }

    const currentStock = assertFiniteNonNegative(data.currentStock ?? 0, 'estoque atual');
    const minStockThreshold = assertFiniteNonNegative(data.minStockThreshold ?? 0, 'estoque mínimo');
    const costPerUnit = assertFiniteNonNegative(data.costPerUnit ?? 0, 'custo unitário');

    const id = `ing_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newIngredient: Ingredient = {
      id,
      name,
      category: data.category,
      unit: data.unit,
      currentStock,
      minStockThreshold,
      costPerUnit,
      supplier: data.supplier ? String(data.supplier).trim().slice(0, 120) : undefined,
      isAddonIngredient: data.isAddonIngredient ?? data.category === 'Adicionais & Complementos',
      updatedAt: now,
    };

    const auditLog = createAuditLog(
      actor,
      'ESTOQUE_AJUSTADO',
      'Estoque',
      `Novo insumo "${newIngredient.name}" cadastrado com estoque inicial de ${newIngredient.currentStock} ${newIngredient.unit} e limite mínimo de ${newIngredient.minStockThreshold} ${newIngredient.unit} pelo usuário ${actor.name} (${actor.role}).`,
      newIngredient.id,
      undefined,
      newIngredient.currentStock
    );

    if (await this.requirePostgresIfConfigured()) {
      await prisma.$transaction(async (tx) => {
        await tx.ingredient.create({
          select: { id: true },
          data: {
            id: newIngredient.id,
            name: newIngredient.name,
            category: newIngredient.category,
            unit: newIngredient.unit,
            currentStock: newIngredient.currentStock,
            minStockThreshold: newIngredient.minStockThreshold,
            costPerUnit: newIngredient.costPerUnit,
            supplier: newIngredient.supplier ?? null,
            isAddonIngredient: Boolean(newIngredient.isAddonIngredient),
            updatedAt: new Date(newIngredient.updatedAt),
          },
        });
        await tx.auditLog.create({
          select: { id: true },
          data: toAuditPrismaData(auditLog),
        });
      });
    }

    this.ingredients.unshift(newIngredient);
    this.auditLogs.unshift(auditLog);
    this.lastIngredientsSync = 0;
    this.lastAuditLogsSync = 0;

    return { ...newIngredient };
  }

  // ===================== PEDIDOS =====================
  public getOrders(): Order[] {
    return [...this.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  public getOrderById(id: string): Order | undefined {
    return this.orders.find((o) => o.id === id);
  }

  /**
   * REQUISITO 5 & RF04: Criar Pedido com validação estrita de preços/quantidades
   * no servidor e baixa atômica de estoque em transação PostgreSQL.
   */
  public async createOrder(
    data: {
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
        addons?: Array<{ id?: string; name: string; price?: number }>;
        unitPrice?: number;
      }>;
    },
    actor: SystemUser
  ): Promise<Order> {
    if (!data || !Array.isArray(data.items) || data.items.length === 0) {
      throw new AppError('O pedido deve conter pelo menos um item.', 400);
    }
    if (data.items.length > 50) {
      throw new AppError('Limite máximo de 50 itens por pedido excedido.', 400);
    }

    const customerName = String(data.customerName || '').trim().slice(0, 100) || 'Cliente Balcão';
    const customerPhone = data.customerPhone ? String(data.customerPhone).trim().slice(0, 30) : undefined;
    const tableOrTakeaway = String(data.tableOrTakeaway || '').trim().slice(0, 80) || 'Balcão / Viagem';
    const orderNotes = data.notes ? String(data.notes).trim().slice(0, 400) : undefined;

    const paymentMethod: PaymentMethod = data.paymentMethod || 'PIX';
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      throw new AppError(`Forma de pagamento inválida: "${String(data.paymentMethod)}".`, 400);
    }

    let consumptionType = data.consumptionType;
    if (consumptionType && !VALID_CONSUMPTION_TYPES.has(consumptionType)) {
      throw new AppError(`Tipo de consumo inválido: "${String(consumptionType)}".`, 400);
    }
    if (!consumptionType) {
      const tableLower = tableOrTakeaway.toLowerCase();
      if (tableLower.includes('levar') || tableLower.includes('viagem')) {
        consumptionType = 'LEVAR';
      } else if (tableLower.includes('delivery')) {
        consumptionType = 'DELIVERY';
      } else if (tableLower.includes('balcão') || tableLower.includes('balcao')) {
        consumptionType = 'BALCAO';
      } else {
        consumptionType = 'MESA';
      }
    }

    // Valida estrutura e quantidades de cada item ANTES de consultar banco
    const normalizedItemReqs = data.items.map((itemReq, idx) => {
      if (!itemReq || typeof itemReq.productId !== 'string' || !itemReq.productId.trim()) {
        throw new AppError(`Item #${idx + 1} sem productId válido.`, 400);
      }
      const quantity = Number(itemReq.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        throw new AppError(
          `Quantidade inválida no item #${idx + 1}: informe um número inteiro entre 1 e 100.`,
          400
        );
      }
      const requestedAddonNames: string[] = [];
      if (Array.isArray(itemReq.selectedAddons)) {
        for (const a of itemReq.selectedAddons) {
          if (typeof a === 'string' && a.trim()) requestedAddonNames.push(a.trim());
        }
      } else if (Array.isArray(itemReq.addons)) {
        for (const a of itemReq.addons) {
          if (a && typeof a.name === 'string' && a.name.trim()) {
            requestedAddonNames.push(a.name.trim());
          }
        }
      }

      return {
        productId: itemReq.productId.trim(),
        quantity,
        selectedSize: itemReq.selectedSize ? String(itemReq.selectedSize).trim() : undefined,
        requestedAddonNames,
        notes: itemReq.notes ? String(itemReq.notes).trim().slice(0, 250) : undefined,
      };
    });

    const buildVerifiedOrderItems = (productMap: Map<string, Product>) => {
      const orderItems: Order['items'] = [];
      const totalRequestedByProduct = new Map<string, number>();
      let totalAmount = 0;
      let totalCost = 0;

      for (const itemReq of normalizedItemReqs) {
        const product = productMap.get(itemReq.productId);
        if (!product) {
          throw new AppError(`Produto não encontrado (ID: ${itemReq.productId}).`, 404);
        }
        if (product.status !== 'ativo') {
          throw new AppError(`O produto "${product.name}" não está ativo no cardápio.`, 400);
        }

        const accumulatedQty = (totalRequestedByProduct.get(product.id) || 0) + itemReq.quantity;
        if (product.stockQuantity < accumulatedQty) {
          throw new AppError(
            `Estoque insuficiente para "${product.name}". Solicitado: ${accumulatedQty}, Disponível: ${product.stockQuantity}.`,
            400
          );
        }
        totalRequestedByProduct.set(product.id, accumulatedQty);

        // Preço e custo calculados EXCLUSIVAMENTE a partir do catálogo do servidor
        let itemPrice = product.price;
        let itemCost = product.costPrice;
        let itemName = product.name;

        if (itemReq.selectedSize && product.sizes && product.sizes.length > 0) {
          const foundSize = product.sizes.find((s) => s.name === itemReq.selectedSize);
          if (!foundSize) {
            throw new AppError(
              `Tamanho "${itemReq.selectedSize}" não é válido para "${product.name}".`,
              400
            );
          }
          itemPrice = foundSize.price;
          itemCost = foundSize.costPrice ?? product.costPrice;
          itemName = `${product.name} (${foundSize.name})`;
        }

        const verifiedAddonNames: string[] = [];
        if (itemReq.requestedAddonNames.length > 0) {
          const productAddons = product.addons || [];
          for (const addonName of itemReq.requestedAddonNames) {
            const matchedAddon = productAddons.find(
              (a) => a.name.toLowerCase() === addonName.toLowerCase() || a.id === addonName
            );
            if (!matchedAddon) {
              throw new AppError(
                `Adicional "${addonName}" não está disponível para "${product.name}".`,
                400
              );
            }
            if (!Number.isFinite(matchedAddon.price) || matchedAddon.price < 0) {
              throw new AppError(`Preço de adicional inválido no catálogo para "${matchedAddon.name}".`, 400);
            }
            itemPrice += matchedAddon.price;
            verifiedAddonNames.push(matchedAddon.name);
          }
        }

        itemPrice = Number(itemPrice.toFixed(2));
        itemCost = Number(itemCost.toFixed(2));
        const subtotal = Number((itemPrice * itemReq.quantity).toFixed(2));

        totalAmount = Number((totalAmount + subtotal).toFixed(2));
        totalCost = Number((totalCost + itemCost * itemReq.quantity).toFixed(2));

        orderItems.push({
          productId: product.id,
          productName: itemName,
          selectedSize: itemReq.selectedSize,
          selectedAddons: verifiedAddonNames.length > 0 ? verifiedAddonNames : undefined,
          unitPrice: itemPrice,
          costPrice: itemCost,
          quantity: itemReq.quantity,
          subtotal,
          notes: itemReq.notes,
        });
      }

      return { orderItems, totalRequestedByProduct, totalAmount, totalCost };
    };

    // ==================== CAMINHO POSTGRESQL (TRANSACIONAL) ====================
    if (await this.requirePostgresIfConfigured()) {
      const uniqueProductIds = Array.from(new Set(normalizedItemReqs.map((i) => i.productId)));
      let lastError: any = null;

      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const { createdOrder, auditLogsToCache } = await prisma.$transaction(async (tx) => {
            const dbProducts = await tx.product.findMany({
              where: { id: { in: uniqueProductIds } },
              include: { sizes: true, addons: true },
            });

            const productMap = new Map<string, Product>();
            for (const p of dbProducts) {
              productMap.set(p.id, {
                id: p.id,
                name: p.name,
                description: p.description,
                price: p.price,
                costPrice: p.costPrice,
                category: p.category as Product['category'],
                subcategory: p.subcategory || undefined,
                imageUrl: p.imageUrl,
                cutoutImageUrl: p.cutoutImageUrl || undefined,
                stockQuantity: p.stockQuantity,
                minStockThreshold: p.minStockThreshold,
                status: p.status as Product['status'],
                hasSizes: p.hasSizes,
                hasAddons: p.hasAddons,
                sizes: p.sizes.map((s) => ({
                  name: s.name,
                  price: s.price,
                  costPrice: s.costPrice || undefined,
                })),
                addons: p.addons.map((a) => ({ id: a.id, name: a.name, price: a.price })),
                createdAt: p.createdAt.toISOString(),
                updatedAt: p.updatedAt.toISOString(),
              });
            }

            const { orderItems, totalRequestedByProduct, totalAmount, totalCost } =
              buildVerifiedOrderItems(productMap);

            // Gera número de pedido a partir do maior existente no banco (+ retry em colisão P2002)
            const maxAgg = await tx.order.aggregate({ _max: { orderNumber: true } });
            const orderNumber = Math.max(2000, (maxAgg._max.orderNumber ?? 1999) + 1) + attempt;
            const now = new Date();
            const orderId = generateUniqueId('ord');

            const stockAuditLogs: AuditLog[] = [];

            // Baixa atômica de estoque com condição stockQuantity >= qty para impedir overselling concorrente
            for (const [prodId, qtyToDeduct] of totalRequestedByProduct.entries()) {
              const prod = productMap.get(prodId)!;
              const updated = await tx.product.updateMany({
                where: {
                  id: prodId,
                  status: 'ativo',
                  stockQuantity: { gte: qtyToDeduct },
                },
                data: {
                  stockQuantity: { decrement: qtyToDeduct },
                },
              });

              if (updated.count === 0) {
                throw new AppError(
                  `Estoque insuficiente para "${prod.name}" devido a pedidos simultâneos. Atualize e tente novamente.`,
                  409
                );
              }

              const newStock = Math.max(0, prod.stockQuantity - qtyToDeduct);
              stockAuditLogs.push(
                createAuditLog(
                  actor,
                  'ESTOQUE_AJUSTADO',
                  'Estoque',
                  `Baixa automática de estoque: Pedido #${orderNumber} (${customerName}) subtraiu ${qtyToDeduct} un. de "${prod.name}". Estoque atual: ${newStock}.`,
                  prod.id,
                  prod.stockQuantity,
                  newStock
                )
              );
            }

            const persistedOrder = await tx.order.create({
              include: { items: true },
              data: {
                id: orderId,
                orderNumber,
                customerName,
                customerPhone: customerPhone ?? null,
                tableOrTakeaway,
                consumptionType: consumptionType || 'MESA',
                notes: orderNotes ?? null,
                totalAmount,
                totalCost,
                status: 'recebido',
                paymentMethod,
                stockDeducted: true,
                createdAt: now,
                updatedAt: now,
                items: {
                  create: orderItems.map((it) => ({
                    productId: it.productId,
                    productName: it.productName,
                    selectedSize: it.selectedSize ?? null,
                    selectedAddons: it.selectedAddons ? JSON.stringify(it.selectedAddons) : null,
                    unitPrice: it.unitPrice,
                    costPrice: it.costPrice,
                    quantity: it.quantity,
                    subtotal: it.subtotal,
                    notes: it.notes ?? null,
                  })),
                },
              },
            });

            const orderLog = createAuditLog(
              actor,
              'PEDIDO_FINALIZADO',
              'Pedido',
              `Novo Pedido #${orderNumber} registrado para "${customerName}" [${tableOrTakeaway}] no valor de R$ ${totalAmount.toFixed(2)}${orderNotes ? ` (Obs: "${orderNotes}")` : ''}.`,
              orderId,
              null,
              totalAmount
            );

            const allLogs = [orderLog, ...stockAuditLogs];
            await tx.auditLog.createMany({
              data: allLogs.map(toAuditPrismaData),
            });

            return {
              createdOrder: mapPrismaOrderToOrder(persistedOrder),
              auditLogsToCache: allLogs,
            };
          });

          this.orders = [createdOrder, ...this.orders.filter((o) => o.id !== createdOrder.id)];
          for (const log of auditLogsToCache) {
            this.auditLogs.unshift(log);
          }
          this.lastOrdersSync = 0;
          this.invalidateProductsCache();
          this.lastAuditLogsSync = 0;

          return createdOrder;
        } catch (err: any) {
          if (err instanceof AppError) throw err;
          if (err?.code === 'P2002' && attempt < 4) {
            lastError = err;
            continue;
          }
          throw err;
        }
      }

      throw lastError || new AppError('Não foi possível gerar número único para o pedido.', 409);
    }

    // ==================== MODO MEMÓRIA LOCAL (SEM DATABASE_URL) ====================
    const productMap = new Map(this.products.map((p) => [p.id, p]));
    const { orderItems, totalAmount, totalCost } = buildVerifiedOrderItems(productMap);

    const orderNumber = this.nextOrderNumber++;
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: generateUniqueId('ord'),
      orderNumber,
      customerName,
      customerPhone,
      tableOrTakeaway,
      consumptionType,
      notes: orderNotes,
      items: orderItems,
      totalAmount,
      totalCost,
      status: 'recebido',
      paymentMethod,
      stockDeducted: false,
      createdAt: now,
      updatedAt: now,
    };

    const { updatedProducts, updatedOrder, auditLogs } = deductStockForOrder(
      newOrder,
      this.products,
      actor
    );

    this.products = updatedProducts;
    this.orders.unshift(updatedOrder);
    this.lastOrdersSync = 0;
    this.invalidateProductsCache();

    const orderLog = createAuditLog(
      actor,
      'PEDIDO_FINALIZADO',
      'Pedido',
      `Novo Pedido #${newOrder.orderNumber} registrado para "${newOrder.customerName}" [${newOrder.tableOrTakeaway}] no valor de R$ ${newOrder.totalAmount.toFixed(2)}${newOrder.notes ? ` (Obs: "${newOrder.notes}")` : ''}.`,
      newOrder.id,
      null,
      newOrder.totalAmount
    );
    this.auditLogs.unshift(orderLog);
    for (const log of auditLogs) {
      this.auditLogs.unshift(log);
    }
    this.lastAuditLogsSync = 0;

    return updatedOrder;
  }

  public async updateOrderStatus(
    orderId: string,
    newStatusRaw: unknown,
    actor: SystemUser
  ): Promise<Order> {
    if (typeof newStatusRaw !== 'string' || !VALID_ORDER_STATUSES.has(newStatusRaw as OrderStatus)) {
      throw new AppError(
        `Status de pedido inválido: "${String(newStatusRaw)}". Valores aceitos: recebido, preparando, pronto, entregue, cancelado.`,
        400
      );
    }
    const newStatus = newStatusRaw as OrderStatus;

    // ==================== CAMINHO POSTGRESQL (TRANSACIONAL) ====================
    if (await this.requirePostgresIfConfigured()) {
      const { updatedOrder, logsToCache, stockChanged } = await prisma.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });
        if (!existing) {
          throw new AppError('Pedido não encontrado no banco de dados.', 404);
        }

        const oldStatus = existing.status as OrderStatus;
        const now = new Date();
        let nextStockDeducted = existing.stockDeducted;
        let stockModified = false;
        const extraLogs: AuditLog[] = [];

        // Estorno de estoque ao cancelar pedido
        if (newStatus === 'cancelado' && oldStatus !== 'cancelado' && existing.stockDeducted) {
          const qtyByProd = new Map<string, { qty: number; name: string }>();
          for (const item of existing.items) {
            const cur = qtyByProd.get(item.productId) || { qty: 0, name: item.productName };
            cur.qty += item.quantity;
            qtyByProd.set(item.productId, cur);
          }

          for (const [prodId, info] of qtyByProd.entries()) {
            const prod = await tx.product.findUnique({
              where: { id: prodId },
              select: { id: true, name: true, stockQuantity: true },
            });
            if (prod) {
              const restoredStock = prod.stockQuantity + info.qty;
              await tx.product.update({
                where: { id: prodId },
                select: { id: true },
                data: { stockQuantity: { increment: info.qty } },
              });
              extraLogs.push(
                createAuditLog(
                  actor,
                  'ESTOQUE_AJUSTADO',
                  'Estoque',
                  `Estorno automático de estoque: Cancelamento do Pedido #${existing.orderNumber} (${existing.customerName}) devolveu +${info.qty} un. de "${prod.name}". Estoque atual: ${restoredStock}.`,
                  prod.id,
                  prod.stockQuantity,
                  restoredStock
                )
              );
              stockModified = true;
            }
          }
          nextStockDeducted = false;
        }

        // Re-baixa de estoque caso um pedido cancelado seja reativado
        if (oldStatus === 'cancelado' && newStatus !== 'cancelado' && !existing.stockDeducted) {
          const qtyByProd = new Map<string, number>();
          for (const item of existing.items) {
            qtyByProd.set(item.productId, (qtyByProd.get(item.productId) || 0) + item.quantity);
          }
          for (const [prodId, qty] of qtyByProd.entries()) {
            const prod = await tx.product.findUnique({
              where: { id: prodId },
              select: { id: true, name: true, stockQuantity: true },
            });
            if (!prod) continue;
            const res = await tx.product.updateMany({
              where: { id: prodId, stockQuantity: { gte: qty } },
              data: { stockQuantity: { decrement: qty } },
            });
            if (res.count === 0) {
              throw new AppError(
                `Estoque insuficiente para reativar pedido: "${prod.name}" tem apenas ${prod.stockQuantity} un.`,
                409
              );
            }
            const newQty = Math.max(0, prod.stockQuantity - qty);
            extraLogs.push(
              createAuditLog(
                actor,
                'ESTOQUE_AJUSTADO',
                'Estoque',
                `Baixa automática de estoque (reativação): Pedido #${existing.orderNumber} subtraiu ${qty} un. de "${prod.name}". Estoque atual: ${newQty}.`,
                prod.id,
                prod.stockQuantity,
                newQty
              )
            );
            stockModified = true;
          }
          nextStockDeducted = true;
        }

        const updatePayload: {
          status: string;
          stockDeducted: boolean;
          startedPreparingAt?: Date | null;
          readyAt?: Date | null;
          deliveredAt?: Date | null;
        } = {
          status: newStatus,
          stockDeducted: nextStockDeducted,
        };

        if (newStatus === 'preparando' && !existing.startedPreparingAt) {
          updatePayload.startedPreparingAt = now;
        } else if (newStatus === 'pronto') {
          updatePayload.readyAt = now;
          if (oldStatus === 'entregue') {
            updatePayload.deliveredAt = null;
          }
        } else if (newStatus === 'entregue') {
          updatePayload.deliveredAt = now;
        } else if (newStatus === 'recebido' || newStatus === 'cancelado') {
          if (oldStatus === 'entregue') {
            updatePayload.deliveredAt = null;
          }
        }

        const persisted = await tx.order.update({
          where: { id: existing.id },
          include: { items: true },
          data: updatePayload,
        });

        const statusLog = createAuditLog(
          actor,
          'PEDIDO_FINALIZADO',
          'Pedido',
          `Usuário ${actor.name} (${actor.role}) alterou status do Pedido #${existing.orderNumber} de "${oldStatus}" para "${newStatus}".`,
          existing.id,
          oldStatus,
          newStatus
        );

        const allLogs = [statusLog, ...extraLogs];
        await tx.auditLog.createMany({
          data: allLogs.map(toAuditPrismaData),
        });

        return {
          updatedOrder: mapPrismaOrderToOrder(persisted),
          logsToCache: allLogs,
          stockChanged: stockModified,
        };
      });

      this.orders = [updatedOrder, ...this.orders.filter((o) => o.id !== updatedOrder.id)];
      for (const log of logsToCache) {
        this.auditLogs.unshift(log);
      }
      this.lastOrdersSync = 0;
      this.lastAuditLogsSync = 0;
      if (stockChanged) {
        this.invalidateProductsCache();
      }

      return updatedOrder;
    }

    // ==================== MODO MEMÓRIA LOCAL (SEM DATABASE_URL) ====================
    const order = this.getOrderById(orderId);
    if (!order) throw new AppError('Pedido não encontrado.', 404);

    const oldStatus = order.status;
    const now = new Date().toISOString();

    if (newStatus === 'cancelado' && oldStatus !== 'cancelado' && order.stockDeducted) {
      const { updatedProducts, updatedOrder, auditLogs } = restoreStockForCanceledOrder(
        order,
        this.products,
        actor
      );
      this.products = updatedProducts;
      order.stockDeducted = updatedOrder.stockDeducted;
      for (const l of auditLogs) this.auditLogs.unshift(l);
      this.invalidateProductsCache();
    }

    order.status = newStatus;
    order.updatedAt = now;
    this.lastOrdersSync = 0;

    if (newStatus === 'preparando' && !order.startedPreparingAt) {
      order.startedPreparingAt = now;
    } else if (newStatus === 'pronto') {
      order.readyAt = now;
      if (oldStatus === 'entregue') order.deliveredAt = undefined;
    } else if (newStatus === 'entregue') {
      order.deliveredAt = now;
    } else if (oldStatus === 'entregue') {
      order.deliveredAt = undefined;
    }

    const log = createAuditLog(
      actor,
      'PEDIDO_FINALIZADO',
      'Pedido',
      `Usuário ${actor.name} (${actor.role}) alterou status do Pedido #${order.orderNumber} de "${oldStatus}" para "${newStatus}".`,
      order.id,
      oldStatus,
      newStatus
    );
    this.auditLogs.unshift(log);
    this.lastAuditLogsSync = 0;

    return { ...order };
  }

  // ===================== AUDITORIA =====================
  public getAuditLogs(filterType?: string, search?: string): AuditLog[] {
    let list = [...this.auditLogs];

    if (filterType && filterType !== 'ALL') {
      list = list.filter((l) => l.actionType === filterType);
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (l) =>
          l.details.toLowerCase().includes(q) ||
          l.userName.toLowerCase().includes(q) ||
          l.userRole.toLowerCase().includes(q)
      );
    }

    return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }
}

export const db = new DatabaseStore();
