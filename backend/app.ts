import crypto from 'crypto';
import express, { Request, Response, NextFunction, RequestHandler } from 'express';
import { db, AppError } from './db/db.ts';
import { storeConfigDb } from './db/storeConfigDb.ts';
import {
  processProductImagesForStorage,
  processStoreConfigImagesForStorage,
} from './services/storage.ts';
import { SystemUser, UserRole } from '../shared/types/index.ts';
import {
  calculateDailyMetrics,
  calculateLast7DaysSales,
  generateSalesReport,
  generateABCCurveReport,
  generateCustomerReport,
} from '../shared/logic/cafeRules.ts';

interface RequestWithActor extends Request {
  actor?: SystemUser;
}

function asyncHandler(
  fn: (req: RequestWithActor, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as RequestWithActor, res, next)).catch(next);
  };
}

/**
 * Comparação em tempo constante para evitar timing attacks na validação de tokens administrativos.
 */
function timingSafeMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function extractAdminToken(req: Request): string {
  const authHeader = req.header('authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return (req.header('x-admin-token') || '').trim();
}

function isValidAdminToken(req: Request): boolean {
  const configuredToken = process.env.ADMIN_ACCESS_TOKEN?.trim();
  if (!configuredToken) return false;
  const provided = extractAdminToken(req);
  if (!provided) return false;
  return timingSafeMatch(provided, configuredToken);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const configuredToken = process.env.ADMIN_ACCESS_TOKEN?.trim();
  if (!configuredToken) {
    next();
    return;
  }
  if (!isValidAdminToken(req)) {
    res.status(401).json({
      error: 'Autenticação administrativa obrigatória. Informe o token de acesso.',
      code: 'ADMIN_AUTH_REQUIRED',
    });
    return;
  }
  next();
}

function requireRoles(...allowedRoles: UserRole[]): RequestHandler {
  return asyncHandler(async (req, _res, next) => {
    await db.syncUsers();
    const actor = db.resolveActor(req.header('x-actor-user-id') || undefined, true);
    req.actor = actor;
    if (allowedRoles.length > 0 && !allowedRoles.includes(actor.role)) {
      throw new AppError(
        `Acesso negado: o perfil "${actor.role}" não tem permissão para esta operação.`,
        403
      );
    }
    next();
  });
}

function createRateLimiter(options: { windowMs: number; maxRequests: number; keyPrefix: string }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req, res, next) => {
    const now = Date.now();
    // Limpeza simples quando o mapa cresce para evitar consumo ilimitado de memória
    if (hits.size > 2000) {
      for (const [k, v] of hits.entries()) {
        if (v.resetAt <= now) hits.delete(k);
      }
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${options.keyPrefix}:${ip}`;
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    entry.count += 1;
    if (entry.count > options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'Muitas requisições em pouco tempo. Aguarde alguns segundos e tente novamente.',
      });
      return;
    }

    next();
  };
}

export function createExpressApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Cabeçalhos básicos de segurança HTTP
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  const standardJsonParser = express.json({ limit: '512kb' });
  const productImageJsonParser = express.json({ limit: '10mb' });

  const generalLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 240,
    keyPrefix: 'api',
  });
  const orderCreateLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 25,
    keyPrefix: 'orders_create',
  });
  const mutationLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 60,
    keyPrefix: 'mutations',
  });

  const router = express.Router();
  router.use(generalLimiter);

  const ALL_STAFF_ROLES: UserRole[] = ['Administrador', 'Sub-gerente', 'Barista / Caixa'];
  const MANAGER_ROLES: UserRole[] = ['Administrador', 'Sub-gerente'];
  const ADMIN_ONLY: UserRole[] = ['Administrador'];

  // ==================== ROTAS DE USUÁRIOS E PERFIL ====================
  router.get(
    '/users',
    asyncHandler(async (_req, res) => {
      await db.syncUsers();
      res.setHeader('Cache-Control', 'no-store');
      res.json(db.getUsers());
    })
  );

  router.get(
    '/currentUser',
    asyncHandler(async (req, res) => {
      await db.syncUsers();
      const actor = db.resolveActor(req.header('x-actor-user-id') || undefined);
      res.setHeader('Cache-Control', 'no-store');
      res.json(actor);
    })
  );

  router.post(
    '/switchUser',
    standardJsonParser,
    mutationLimiter,
    asyncHandler(async (req, res) => {
      await db.syncUsers();
      const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
      if (!userId) {
        throw new AppError('userId é obrigatório.', 400);
      }
      const user = db.getUserById(userId);
      res.json(user);
    })
  );

  // ==================== ROTAS DE PRODUTOS ====================
  // 1. Gestão de Produtos (Cardápio) com ETag / 304 para evitar reenvio de imagens
  router.get(
    '/products',
    asyncHandler(async (req, res) => {
      await db.syncProductsFull();
      const includeInactive = req.query.includeInactive === 'true';
      const etag = db.getProductsEtag(includeInactive);
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-cache');

      if (req.headers['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }

      res.json(db.getProducts(includeInactive));
    })
  );

  router.post(
    '/products',
    requireAdminAuth,
    mutationLimiter,
    productImageJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncProductsMetadata();
      const productIdHint = typeof req.body?.id === 'string' ? req.body.id : `prod_${Date.now()}`;
      const preparedBody = await processProductImagesForStorage(req.body || {}, productIdHint);
      const product = await db.createProduct(preparedBody, req.actor!);
      res.status(201).json(product);
    })
  );

  router.put(
    '/products/:id',
    requireAdminAuth,
    mutationLimiter,
    productImageJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncProductsMetadata(!db.getProductById(req.params.id));
      const preparedBody = await processProductImagesForStorage(req.body || {}, req.params.id);
      const product = await db.updateProduct(req.params.id, preparedBody, req.actor!);
      res.json(product);
    })
  );

  // ⭐ REQUISITO 4 (PONTO DE OURO): Exclusão Lógica
  router.delete(
    '/products/:id',
    requireAdminAuth,
    mutationLimiter,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncProductsMetadata(!db.getProductById(req.params.id));
      const product = await db.softDeleteProduct(req.params.id, req.actor!);
      res.json({
        message: 'Produto desativado com sucesso (exclusão lógica). O histórico de vendas foi mantido.',
        product,
      });
    })
  );

  router.post(
    '/products/:id/restore',
    requireAdminAuth,
    mutationLimiter,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncProductsMetadata(!db.getProductById(req.params.id));
      const product = await db.restoreProduct(req.params.id, req.actor!);
      res.json({
        message: 'Produto reativado com sucesso no cardápio.',
        product,
      });
    })
  );

  // ==================== ROTAS DE ESTOQUE ====================
  router.post(
    '/products/:id/stock',
    requireAdminAuth,
    mutationLimiter,
    standardJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncProductsMetadata(!db.getProductById(req.params.id));
      const { newStock, reason } = req.body || {};
      const product = await db.adjustStock(req.params.id, newStock, reason, req.actor!);
      res.json(product);
    })
  );

  router.get(
    '/stock/alerts',
    requireAdminAuth,
    asyncHandler(async (_req, res) => {
      await db.syncProductsMetadata();
      res.setHeader('Cache-Control', 'no-store');
      res.json(db.getStockAlerts());
    })
  );

  // ==================== ROTAS DE INGREDIENTES E MATÉRIAS-PRIMAS ====================
  router.get(
    '/ingredients',
    requireAdminAuth,
    asyncHandler(async (_req, res) => {
      await db.syncIngredients();
      res.setHeader('Cache-Control', 'no-store');
      res.json(db.getIngredients());
    })
  );

  router.post(
    '/ingredients',
    requireAdminAuth,
    mutationLimiter,
    standardJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncIngredients();
      const ingredient = await db.createIngredient(req.body || {}, req.actor!);
      res.status(201).json(ingredient);
    })
  );

  router.post(
    '/ingredients/:id/stock',
    requireAdminAuth,
    mutationLimiter,
    standardJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      await db.syncIngredients(!db.getIngredientById(req.params.id));
      const { newStock, reason } = req.body || {};
      const ingredient = await db.adjustIngredientStock(req.params.id, newStock, reason, req.actor!);
      res.json(ingredient);
    })
  );

  // ==================== ROTAS DE PEDIDOS ====================
  router.get(
    '/orders',
    asyncHandler(async (_req, res) => {
      await db.syncOrders();
      res.setHeader('Cache-Control', 'no-store');
      res.json(db.getOrders());
    })
  );

  // REQUISITO 5 & RF04: Criação do pedido com baixa atômica no estoque e validação de preços no servidor
  router.post(
    '/orders',
    orderCreateLimiter,
    standardJsonParser,
    asyncHandler(async (req, res) => {
      await db.syncUsers();
      const actor = db.resolveActor(req.header('x-actor-user-id') || undefined);
      const order = await db.createOrder(req.body || {}, actor);
      res.status(201).json(order);
    })
  );

  router.patch(
    '/orders/:id/status',
    requireAdminAuth,
    mutationLimiter,
    standardJsonParser,
    requireRoles(...ALL_STAFF_ROLES),
    asyncHandler(async (req, res) => {
      const order = await db.updateOrderStatus(req.params.id, req.body?.status, req.actor!);
      res.json(order);
    })
  );

  // ==================== CONFIGURAÇÕES VISUAIS & CATEGORIAS ====================
  router.get(
    '/store-config',
    asyncHandler(async (req, res) => {
      const { config, etag } = await storeConfigDb.getStoreConfig();
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-cache');

      if (req.headers['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }

      res.json(config);
    })
  );

  router.put(
    '/store-config',
    requireAdminAuth,
    mutationLimiter,
    productImageJsonParser,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      const prepared = await processStoreConfigImagesForStorage(req.body || {});
      const { config, etag } = await storeConfigDb.updateStoreConfig(prepared);
      res.setHeader('ETag', etag);
      res.json(config);
    })
  );

  // ==================== SINCRONIZAÇÃO LEVE EM TEMPO REAL (SEM IMAGENS) ====================
  router.get(
    '/sync/live',
    asyncHandler(async (_req, res) => {
      const [, , storeConfigRes] = await Promise.all([
        db.syncOrders(true),
        db.syncProductsMetadata(),
        storeConfigDb.getStoreConfig(),
      ]);
      const orders = db.getOrders();
      const products = db.getProducts(true);
      const metrics = calculateDailyMetrics(orders, products);
      const last7Days = calculateLast7DaysSales(orders);
      const alerts = db.getStockAlerts();
      const recentOrders = orders.slice(0, 6);
      const productsMeta = db.getProductsMeta(true);

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        orders,
        dashboard: {
          metrics,
          last7Days,
          alerts,
          recentOrders,
        },
        productsMeta,
        storeConfigUpdatedAt: storeConfigRes.config.updatedAt,
      });
    })
  );

  // ==================== DASHBOARD GERENCIAL ====================
  router.get(
    '/dashboard',
    requireAdminAuth,
    asyncHandler(async (_req, res) => {
      await Promise.all([db.syncOrders(true), db.syncProductsMetadata()]);
      const orders = db.getOrders();
      const products = db.getProducts(true);
      const metrics = calculateDailyMetrics(orders, products);
      const last7Days = calculateLast7DaysSales(orders);
      const alerts = db.getStockAlerts();
      const recentOrders = orders.slice(0, 6);

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        metrics,
        last7Days,
        alerts,
        recentOrders,
      });
    })
  );

  // ==================== ÁREA DE RELATÓRIOS ====================
  router.get(
    '/reports/sales',
    requireAdminAuth,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (req, res) => {
      const { start, end } = req.query as { start?: string; end?: string };
      const orders = await db.getOrdersForReports();
      const report = generateSalesReport(orders, start, end);
      res.setHeader('Cache-Control', 'no-store');
      res.json(report);
    })
  );

  router.get(
    '/reports/abc-curve',
    requireAdminAuth,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (_req, res) => {
      const [orders] = await Promise.all([db.getOrdersForReports(), db.syncProductsMetadata()]);
      const products = db.getProducts(true);
      const report = generateABCCurveReport(orders, products);
      res.setHeader('Cache-Control', 'no-store');
      res.json(report);
    })
  );

  router.get(
    '/reports/customers',
    requireAdminAuth,
    requireRoles(...MANAGER_ROLES),
    asyncHandler(async (_req, res) => {
      const orders = await db.getOrdersForReports();
      const report = generateCustomerReport(orders);
      res.setHeader('Cache-Control', 'no-store');
      res.json(report);
    })
  );

  // ==================== AUDITORIA DE SEGURANÇA ====================
  router.get(
    '/audit-logs',
    requireAdminAuth,
    requireRoles(...ADMIN_ONLY),
    asyncHandler(async (req, res) => {
      await db.syncAuditLogs(true);
      const { type, search } = req.query as { type?: string; search?: string };
      const logs = db.getAuditLogs(type, search);
      res.setHeader('Cache-Control', 'no-store');
      res.json(logs);
    })
  );

  // Diagnóstico de saúde (detalhes internos apenas em dev ou com ADMIN_ACCESS_TOKEN válido)
  router.get(
    '/health-db',
    asyncHandler(async (req, res) => {
      const includeDetails =
        process.env.NODE_ENV !== 'production' && !process.env.VERCEL
          ? true
          : isValidAdminToken(req);
      const status = await db.getHealthStatus(includeDetails);
      res.setHeader('Cache-Control', 'no-store');
      res.status(status.status === 'ok' ? 200 : 503).json(status);
    })
  );

  // Reset para dados de demonstração (restrito a Administrador e bloqueado com PostgreSQL em produção)
  router.post(
    '/reset-demo',
    requireAdminAuth,
    mutationLimiter,
    requireRoles(...ADMIN_ONLY),
    asyncHandler(async (_req, res) => {
      db.resetToDefaults();
      res.json({ message: 'Dados restaurados com sucesso para os padrões originais.' });
    })
  );

  // Monta as rotas em /api; fallback na raiz apenas no runtime serverless da Vercel
  app.use('/api', router);
  if (process.env.VERCEL) {
    app.use('/', router);
  }

  // Middleware global de tratamento de erros (captura todas as falhas assíncronas no Express 4)
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError || (typeof err?.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 500)) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }

    if (err?.type === 'entity.too.large') {
      res.status(413).json({
        error: 'Payload muito grande. Comprima a imagem antes de enviar.',
      });
      return;
    }

    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Corpo JSON inválido na requisição.' });
      return;
    }

    if (err?.code === 'P2002') {
      res.status(409).json({ error: 'Registro duplicado no banco de dados. Tente novamente.' });
      return;
    }

    if (err?.code === 'P2003') {
      res.status(400).json({ error: 'Referência inválida a registro inexistente no banco de dados.' });
      return;
    }

    if (err?.code === 'P2025') {
      res.status(404).json({ error: 'Registro não encontrado no banco de dados.' });
      return;
    }

    console.error('❌ Erro interno não tratado na API:', err);
    res.status(500).json({
      error: 'Erro interno ao processar a solicitação no servidor.',
    });
  });

  return app;
}

export const app = createExpressApp();
