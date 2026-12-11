import type {
  Product,
  ProductStatus,
  StockAlert,
  Order,
  AuditLog,
  AuditActionType,
  SystemUser,
  DailyDashboardMetrics,
  DaySalesSummary,
  ABCCurveItem,
  CustomerLoyaltyItem
} from '../types/index.ts';

export const BUSINESS_TIMEZONE = 'America/Sao_Paulo';

/**
 * Converte uma data (Date ou ISO string) para YYYY-MM-DD no fuso horário comercial (Brasília).
 * Evita que pedidos feitos após 21:00 (UTC-3) caiam no dia seguinte por causa de UTC.
 */
export function getBusinessDateStr(
  dateInput: Date | string = new Date(),
  timeZone: string = BUSINESS_TIMEZONE
): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return typeof dateInput === 'string' ? dateInput.slice(0, 10) : '';
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Retorna a data de contabilização financeira do pedido (data de entrega em Brasília).
 */
export function getOrderAccountingDateStr(
  order: Order,
  timeZone: string = BUSINESS_TIMEZONE
): string {
  const refIso = order.deliveredAt || order.updatedAt || order.createdAt;
  return getBusinessDateStr(refIso, timeZone);
}

/**
 * Formata valor monetário em Real Brasileiro
 */
export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Gera um ID único simples
 */
export function generateUniqueId(prefix: string = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Cria um registro de auditoria formatado
 */
export function createAuditLog(
  user: SystemUser,
  actionType: AuditActionType,
  targetEntity: 'Produto' | 'Estoque' | 'Pedido' | 'Sistema',
  details: string,
  targetId?: string,
  oldValue?: string | number | null,
  newValue?: string | number | null
): AuditLog {
  return {
    id: generateUniqueId('log'),
    timestamp: new Date().toISOString(),
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    actionType,
    targetEntity,
    targetId,
    details,
    oldValue: oldValue !== undefined ? oldValue : null,
    newValue: newValue !== undefined ? newValue : null,
  };
}

/**
 * REQUISITO 4 (PONTO DE OURO): Exclusão Lógica
 * Em vez de remover do banco, marca status = 'inativo'.
 * Mantém o produto para integridade de relatórios e histórico de vendas.
 */
export function softDeleteProduct(
  product: Product,
  user: SystemUser
): { updatedProduct: Product; auditLog: AuditLog } {
  const updatedProduct: Product = {
    ...product,
    status: 'inativo',
    updatedAt: new Date().toISOString(),
  };

  const auditLog = createAuditLog(
    user,
    'EXCLUSAO_LOGICA',
    'Produto',
    `Exclusão lógica: Produto "${product.name}" marcado como inativo pelo usuário ${user.name} (${user.role}). O histórico de vendas foi preservado.`,
    product.id,
    'ativo',
    'inativo'
  );

  return { updatedProduct, auditLog };
}

/**
 * Reativação de produto previamente inativado
 */
export function restoreProduct(
  product: Product,
  user: SystemUser
): { updatedProduct: Product; auditLog: AuditLog } {
  const updatedProduct: Product = {
    ...product,
    status: 'ativo',
    updatedAt: new Date().toISOString(),
  };

  const auditLog = createAuditLog(
    user,
    'REATIVACAO_PRODUTO',
    'Produto',
    `Reativação: Produto "${product.name}" reativado no cardápio pelo usuário ${user.name} (${user.role}).`,
    product.id,
    'inativo',
    'ativo'
  );

  return { updatedProduct, auditLog };
}

/**
 * REQUISITO 11: Auditoria de Alteração de Preço
 * Se o preço subir ou descer, registra com detalhes exatos:
 * "Preço do Café alterado de R$ 5,00 para R$ 6,00 pelo usuário Carlos em DD/MM/AAAA"
 */
export function updateProductWithAudit(
  existingProduct: Product,
  updates: Partial<Product>,
  user: SystemUser
): { updatedProduct: Product; auditLogs: AuditLog[] } {
  const auditLogs: AuditLog[] = [];
  const dateFormatted = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  // Checa alteração de preço (Requisito 11)
  if (updates.price !== undefined && updates.price !== existingProduct.price) {
    const oldPriceFormatted = formatCurrencyBRL(existingProduct.price);
    const newPriceFormatted = formatCurrencyBRL(updates.price);
    const detailMsg = `Preço do produto "${existingProduct.name}" alterado de ${oldPriceFormatted} para ${newPriceFormatted} pelo usuário ${user.name} (${user.role}) em ${dateFormatted}.`;
    
    auditLogs.push(
      createAuditLog(
        user,
        'PRECO_ALTERADO',
        'Produto',
        detailMsg,
        existingProduct.id,
        existingProduct.price,
        updates.price
      )
    );
  }

  // Checa ajuste manual de estoque
  if (updates.stockQuantity !== undefined && updates.stockQuantity !== existingProduct.stockQuantity) {
    const diff = updates.stockQuantity - existingProduct.stockQuantity;
    const sign = diff > 0 ? `+${diff}` : `${diff}`;
    const detailMsg = `Estoque de "${existingProduct.name}" ajustado de ${existingProduct.stockQuantity} para ${updates.stockQuantity} (${sign} un.) por ${user.name} (${user.role}).`;
    
    auditLogs.push(
      createAuditLog(
        user,
        'ESTOQUE_AJUSTADO',
        'Estoque',
        detailMsg,
        existingProduct.id,
        existingProduct.stockQuantity,
        updates.stockQuantity
      )
    );
  }

  // Log geral se outras propriedades mudaram sem log específico
  if (auditLogs.length === 0) {
    auditLogs.push(
      createAuditLog(
        user,
        'PRODUTO_ATUALIZADO',
        'Produto',
        `Dados do produto "${updates.name || existingProduct.name}" atualizados por ${user.name} (${user.role}).`,
        existingProduct.id
      )
    );
  }

  const updatedProduct: Product = {
    ...existingProduct,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  return { updatedProduct, auditLogs };
}

/**
 * REQUISITO 19 (RF04): Alerta no Dashboard de Avisos de Estoque Baixo
 * Se chegar a zero: "Esgotado"
 * Se chegar a <= minStockThreshold (ex: 5 unidades): "Atenção: Necessário repor [Produto]"
 */
export function checkStockAlerts(products: Product[]): StockAlert[] {
  const alerts: StockAlert[] = [];

  // Apenas produtos ativos recebem alertas de reposição de estoque
  for (const product of products) {
    if (product.status !== 'ativo') continue;

    if (product.stockQuantity <= 0) {
      alerts.push({
        productId: product.id,
        productName: product.name,
        category: product.category,
        currentStock: product.stockQuantity,
        minStockThreshold: product.minStockThreshold,
        isOutOfStock: true,
        severity: 'critico',
        message: `Atenção Crítica: "${product.name}" está ESGOTADO no cardápio! Necessário repor imediatamente.`,
      });
    } else if (product.stockQuantity <= product.minStockThreshold) {
      alerts.push({
        productId: product.id,
        productName: product.name,
        category: product.category,
        currentStock: product.stockQuantity,
        minStockThreshold: product.minStockThreshold,
        isOutOfStock: false,
        severity: 'atencao',
        message: `Atenção: Necessário repor "${product.name}" (restam apenas ${product.stockQuantity} un., mínimo: ${product.minStockThreshold}).`,
      });
    }
  }

  // Ordena os críticos primeiro, depois por menor quantidade em estoque
  return alerts.sort((a, b) => {
    if (a.isOutOfStock && !b.isOutOfStock) return -1;
    if (!a.isOutOfStock && b.isOutOfStock) return 1;
    return a.currentStock - b.currentStock;
  });
}

/**
 * REQUISITO 5 & RF04: Baixa Automática no Estoque
 * Toda vez que um pedido é finalizado pelo cliente e sai para entrega/balcão,
 * o sistema subtrai automaticamente os itens do estoque.
 */
export function deductStockForOrder(
  order: Order,
  products: Product[],
  user: SystemUser
): { updatedProducts: Product[]; updatedOrder: Order; auditLogs: AuditLog[] } {
  if (order.stockDeducted) {
    return { updatedProducts: products, updatedOrder: order, auditLogs: [] };
  }

  const auditLogs: AuditLog[] = [];
  const stockDeltas = new Map<string, number>();

  for (const item of order.items) {
    stockDeltas.set(item.productId, (stockDeltas.get(item.productId) || 0) + item.quantity);

    // Se o item for um combo composto por itens avulsos mapeados, dá baixa nos itens individuais do combo
    const prod = products.find((p) => p.id === item.productId);
    if (prod && prod.isCombo && prod.comboItems && prod.comboItems.length > 0) {
      for (const cItem of prod.comboItems) {
        const needed = cItem.quantity * item.quantity;
        stockDeltas.set(cItem.productId, (stockDeltas.get(cItem.productId) || 0) + needed);
      }
    }
  }

  const updatedProducts = products.map((prod) => {
    const qtyToDeduct = stockDeltas.get(prod.id);
    if (!qtyToDeduct) return prod;

    const newStock = Math.max(0, prod.stockQuantity - qtyToDeduct);
    const detailMsg = `Baixa automática de estoque: Pedido #${order.orderNumber} (${order.customerName}) subtraiu ${qtyToDeduct} un. de "${prod.name}". Estoque atual: ${newStock}.`;

    auditLogs.push(
      createAuditLog(
        user,
        'ESTOQUE_AJUSTADO',
        'Estoque',
        detailMsg,
        prod.id,
        prod.stockQuantity,
        newStock
      )
    );

    return {
      ...prod,
      stockQuantity: newStock,
      updatedAt: new Date().toISOString(),
    };
  });

  const updatedOrder: Order = {
    ...order,
    stockDeducted: true,
    updatedAt: new Date().toISOString(),
  };

  return { updatedProducts, updatedOrder, auditLogs };
}

/**
 * Estorno automático de estoque quando um pedido é cancelado
 */
export function restoreStockForCanceledOrder(
  order: Order,
  products: Product[],
  user: SystemUser
): { updatedProducts: Product[]; updatedOrder: Order; auditLogs: AuditLog[] } {
  if (!order.stockDeducted) {
    return { updatedProducts: products, updatedOrder: order, auditLogs: [] };
  }

  const auditLogs: AuditLog[] = [];
  const stockDeltas = new Map<string, number>();

  for (const item of order.items) {
    stockDeltas.set(item.productId, (stockDeltas.get(item.productId) || 0) + item.quantity);

    const prod = products.find((p) => p.id === item.productId);
    if (prod && prod.isCombo && prod.comboItems && prod.comboItems.length > 0) {
      for (const cItem of prod.comboItems) {
        const toRestore = cItem.quantity * item.quantity;
        stockDeltas.set(cItem.productId, (stockDeltas.get(cItem.productId) || 0) + toRestore);
      }
    }
  }

  const updatedProducts = products.map((prod) => {
    const qtyToRestore = stockDeltas.get(prod.id);
    if (!qtyToRestore) return prod;

    const newStock = prod.stockQuantity + qtyToRestore;
    const detailMsg = `Estorno automático de estoque: Cancelamento do Pedido #${order.orderNumber} (${order.customerName}) devolveu +${qtyToRestore} un. de "${prod.name}". Estoque atual: ${newStock}.`;

    auditLogs.push(
      createAuditLog(
        user,
        'ESTOQUE_AJUSTADO',
        'Estoque',
        detailMsg,
        prod.id,
        prod.stockQuantity,
        newStock
      )
    );

    return {
      ...prod,
      stockQuantity: newStock,
      updatedAt: new Date().toISOString(),
    };
  });

  const updatedOrder: Order = {
    ...order,
    stockDeducted: false,
    updatedAt: new Date().toISOString(),
  };

  return { updatedProducts, updatedOrder, auditLogs };
}

/**
 * REQUISITO 8: Dashboard Gerencial
 * Contabiliza vendas exclusivamente quando o pedido é marcado como 'entregue'
 * (usando a data de entrega no fuso horário de Brasília).
 * - Faturamento do Dia
 * - Quantidade de Pedidos Entregues Hoje
 * - Ticket Médio
 * - Lucro Estimado
 */
export function calculateDailyMetrics(
  orders: Order[],
  products: Product[],
  todayDateStr?: string
): DailyDashboardMetrics {
  const targetDatePrefix = todayDateStr || getBusinessDateStr(new Date());

  const todayOrders = orders.filter((order) => {
    return (
      order.status === 'entregue' &&
      getOrderAccountingDateStr(order) === targetDatePrefix
    );
  });

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const todayOrdersCount = todayOrders.length;
  const todayAverageTicket =
    todayOrdersCount > 0 ? todayRevenue / todayOrdersCount : 0;
  const todayTotalCost = todayOrders.reduce((sum, o) => sum + (o.totalCost || 0), 0);
  const todayProfit = todayRevenue - todayTotalCost;

  const alerts = checkStockAlerts(products);
  const lowStockAlertsCount = alerts.filter((a) => !a.isOutOfStock).length;
  const outOfStockCount = alerts.filter((a) => a.isOutOfStock).length;

  return {
    todayRevenue,
    todayOrdersCount,
    todayAverageTicket,
    todayProfit,
    lowStockAlertsCount,
    outOfStockCount,
  };
}

/**
 * Gráfico simples: Vendas (pedidos entregues) nos últimos 7 dias no fuso horário de Brasília
 */
export function calculateLast7DaysSales(
  orders: Order[],
  baseDate?: Date
): DaySalesSummary[] {
  const result: DaySalesSummary[] = [];
  const reference = baseDate ? new Date(baseDate) : new Date();
  const baseBusinessDateStr = getBusinessDateStr(reference);
  const [baseYear, baseMonth, baseDay] = baseBusinessDateStr.split('-').map(Number);

  for (let i = 6; i >= 0; i--) {
    // Usa meio-dia UTC para evitar deslocamentos de dia em qualquer timezone ao subtrair dias
    const d = new Date(Date.UTC(baseYear, baseMonth - 1, baseDay - i, 12, 0, 0));
    const dateStr = getBusinessDateStr(d);
    const dayName = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      timeZone: BUSINESS_TIMEZONE,
    })
      .format(d)
      .replace('.', '');
    const dayMonth = `${dateStr.slice(8, 10)}/${dateStr.slice(5, 7)}`;
    const label = `${dayName.toUpperCase()} ${dayMonth}`;

    const dayOrders = orders.filter(
      (o) => o.status === 'entregue' && getOrderAccountingDateStr(o) === dateStr
    );
    const revenue = dayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    result.push({
      date: dateStr,
      label,
      revenue,
      ordersCount: dayOrders.length,
    });
  }

  return result;
}

/**
 * REQUISITO 10: Relatório 1 - Vendas por Período (somente pedidos entregues)
 */
export function generateSalesReport(
  orders: Order[],
  startDateStr?: string,
  endDateStr?: string
) {
  const filtered = orders.filter((o) => {
    if (o.status !== 'entregue') return false;
    const orderDate = getOrderAccountingDateStr(o);
    if (startDateStr && orderDate < startDateStr) return false;
    if (endDateStr && orderDate > endDateStr) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalCost = filtered.reduce((acc, o) => acc + (o.totalCost || 0), 0);
  const totalProfit = totalRevenue - totalCost;
  const totalOrders = filtered.length;
  const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Itens agregados vendidos
  const itemMap = new Map<string, { name: string; quantity: number; revenue: number; cost: number }>();
  for (const order of filtered) {
    for (const item of order.items) {
      const existing = itemMap.get(item.productId) || {
        name: item.productName,
        quantity: 0,
        revenue: 0,
        cost: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.subtotal;
      existing.cost += (item.costPrice || 0) * item.quantity;
      itemMap.set(item.productId, existing);
    }
  }

  const itemsSoldSummary = Array.from(itemMap.entries()).map(([productId, val]) => ({
    productId,
    productName: val.name,
    quantity: val.quantity,
    totalRevenue: val.revenue,
    totalProfit: val.revenue - val.cost,
  })).sort((a, b) => b.totalRevenue - a.totalRevenue);

  return {
    totalRevenue,
    totalCost,
    totalProfit,
    totalOrders,
    averageTicket,
    orders: filtered,
    itemsSoldSummary,
  };
}

/**
 * REQUISITO 10: Relatório 2 - Curva ABC (Mais Vendidos / Giro de Estoque)
 * - Classe A: produtos de altíssimo impacto (até 80% do faturamento)
 * - Classe B: produtos de médio impacto (próximos 15%, acumula até 95%)
 * - Classe C: produtos de baixo giro / encalhados (últimos 5%)
 */
export function generateABCCurveReport(
  orders: Order[],
  products: Product[]
): {
  items: ABCCurveItem[];
  classASummary: { count: number; revenue: number };
  classBSummary: { count: number; revenue: number };
  classCSummary: { count: number; revenue: number };
  totalRevenue: number;
} {
  const deliveredOrders = orders.filter((o) => o.status === 'entregue');
  const revenueByProduct = new Map<string, { quantity: number; revenue: number }>();

  for (const order of deliveredOrders) {
    for (const item of order.items) {
      const cur = revenueByProduct.get(item.productId) || { quantity: 0, revenue: 0 };
      cur.quantity += item.quantity;
      cur.revenue += item.subtotal;
      revenueByProduct.set(item.productId, cur);
    }
  }

  const totalRevenue = Array.from(revenueByProduct.values()).reduce(
    (sum, val) => sum + val.revenue,
    0
  );

  // Mapeia todos os produtos (inclusive os com 0 vendas, que entram na classe C como encalhados)
  const itemsWithRevenue = products.map((prod) => {
    const sales = revenueByProduct.get(prod.id) || { quantity: 0, revenue: 0 };
    const percentage = totalRevenue > 0 ? (sales.revenue / totalRevenue) * 100 : 0;
    return {
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      quantitySold: sales.quantity,
      totalRevenue: sales.revenue,
      percentageOfRevenue: percentage,
      currentStock: prod.stockQuantity,
      status: prod.status,
    };
  });

  // Ordena por faturamento decrescente
  itemsWithRevenue.sort((a, b) => b.totalRevenue - a.totalRevenue);

  let cumulative = 0;
  const items: ABCCurveItem[] = [];

  for (const item of itemsWithRevenue) {
    cumulative += item.percentageOfRevenue;
    // Arredondamento para evitar imprecisões de float
    const cumulativeFixed = Number(Math.min(100, cumulative).toFixed(2));
    
    let classification: 'A' | 'B' | 'C' = 'C';
    if (cumulativeFixed <= 80 || items.length === 0) {
      classification = 'A';
    } else if (cumulativeFixed <= 95) {
      classification = 'B';
    } else {
      classification = 'C';
    }

    items.push({
      ...item,
      percentageOfRevenue: Number(item.percentageOfRevenue.toFixed(2)),
      cumulativePercentage: cumulativeFixed,
      classification,
    });
  }

  const classA = items.filter((i) => i.classification === 'A');
  const classB = items.filter((i) => i.classification === 'B');
  const classC = items.filter((i) => i.classification === 'C');

  return {
    items,
    classASummary: {
      count: classA.length,
      revenue: classA.reduce((s, i) => s + i.totalRevenue, 0),
    },
    classBSummary: {
      count: classB.length,
      revenue: classB.reduce((s, i) => s + i.totalRevenue, 0),
    },
    classCSummary: {
      count: classC.length,
      revenue: classC.reduce((s, i) => s + i.totalRevenue, 0),
    },
    totalRevenue,
  };
}

/**
 * REQUISITO 10: Relatório 3 - Clientes Fiéis (Quem mais comprou)
 */
export function generateCustomerReport(orders: Order[]): CustomerLoyaltyItem[] {
  const customerMap = new Map<string, {
    ordersCount: number;
    totalSpent: number;
    lastOrderDate: string;
    productCounts: Map<string, number>;
  }>();

  const validOrders = orders.filter((o) => o.status === 'entregue');

  for (const o of validOrders) {
    const key = o.customerName.trim() || 'Cliente Não Identificado';
    const orderTimestamp = o.deliveredAt || o.updatedAt || o.createdAt;
    const existing = customerMap.get(key) || {
      ordersCount: 0,
      totalSpent: 0,
      lastOrderDate: orderTimestamp,
      productCounts: new Map<string, number>(),
    };

    existing.ordersCount += 1;
    existing.totalSpent += o.totalAmount;
    if (orderTimestamp > existing.lastOrderDate) {
      existing.lastOrderDate = orderTimestamp;
    }

    for (const item of o.items) {
      const pCount = existing.productCounts.get(item.productName) || 0;
      existing.productCounts.set(item.productName, pCount + item.quantity);
    }

    customerMap.set(key, existing);
  }

  const result: CustomerLoyaltyItem[] = [];

  for (const [customerName, data] of customerMap.entries()) {
    // Acha o produto favorito
    let favoriteProduct = 'Nenhum';
    let maxQuantity = 0;
    for (const [prodName, qty] of data.productCounts.entries()) {
      if (qty > maxQuantity) {
        maxQuantity = qty;
        favoriteProduct = prodName;
      }
    }

    result.push({
      customerName,
      totalOrders: data.ordersCount,
      totalSpent: data.totalSpent,
      averageTicket: data.ordersCount > 0 ? data.totalSpent / data.ordersCount : 0,
      lastOrderDate: data.lastOrderDate,
      favoriteProduct: maxQuantity > 0 ? favoriteProduct : undefined,
    });
  }

  return result.sort((a, b) => b.totalSpent - a.totalSpent);
}

/**
 * Classifica os pedidos para as 4 colunas do Kanban do Barista
 */
export function classifyOrdersForKanban(orders: Order[]): {
  pendentes: Order[];
  emPreparo: Order[];
  prontos: Order[];
  entregues: Order[];
} {
  const pendentes: Order[] = [];
  const emPreparo: Order[] = [];
  const prontos: Order[] = [];
  const entregues: Order[] = [];

  for (const order of orders) {
    if (order.status === 'recebido') {
      pendentes.push(order);
    } else if (order.status === 'preparando') {
      emPreparo.push(order);
    } else if (order.status === 'pronto') {
      prontos.push(order);
    } else if (order.status === 'entregue') {
      entregues.push(order);
    }
  }

  // Ordena por ordem de chegada (mais antigos primeiro nas colunas de preparo)
  pendentes.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  emPreparo.sort((a, b) => (a.startedPreparingAt || a.createdAt).localeCompare(b.startedPreparingAt || b.createdAt));
  prontos.sort((a, b) => (b.readyAt || b.updatedAt).localeCompare(a.readyAt || a.updatedAt));
  entregues.sort((a, b) => (b.deliveredAt || b.updatedAt).localeCompare(a.deliveredAt || a.updatedAt));

  return { pendentes, emPreparo, prontos, entregues };
}

/**
 * Calcula o tempo decorrido do pedido e urgência para o Barista
 */
export function formatElapsedTime(
  isoDateStr: string,
  nowDate: Date = new Date()
): {
  text: string;
  minutes: number;
  urgency: 'normal' | 'moderada' | 'urgente';
} {
  const orderTime = new Date(isoDateStr).getTime();
  const current = nowDate.getTime();
  const diffMs = Math.max(0, current - orderTime);
  const minutes = Math.floor(diffMs / (1000 * 60));

  let text = '⏱️ agora mesmo';
  if (minutes === 1) {
    text = '⏱️ 1 min atrás';
  } else if (minutes > 1 && minutes < 60) {
    text = `⏱️ ${minutes} min atrás`;
  } else if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMins = minutes % 60;
    text = `⏱️ ${hours}h ${remainingMins}m atrás`;
  }

  let urgency: 'normal' | 'moderada' | 'urgente' = 'normal';
  if (minutes >= 15) {
    urgency = 'urgente';
  } else if (minutes >= 8) {
    urgency = 'moderada';
  }

  return { text, minutes, urgency };
}

/**
 * Transição de status do Barista com auditoria e timestamps
 */
export function advanceOrderStatusWithAudit(
  order: Order,
  user: SystemUser
): { updatedOrder: Order; auditLog: AuditLog; nextStatus: Order['status'] } {
  let nextStatus: Order['status'] = order.status;
  const now = new Date().toISOString();
  const updatedOrder = { ...order, updatedAt: now };

  if (order.status === 'recebido') {
    nextStatus = 'preparando';
    updatedOrder.status = 'preparando';
    updatedOrder.startedPreparingAt = now;
  } else if (order.status === 'preparando') {
    nextStatus = 'pronto';
    updatedOrder.status = 'pronto';
    updatedOrder.readyAt = now;
  } else if (order.status === 'pronto') {
    nextStatus = 'entregue';
    updatedOrder.status = 'entregue';
    updatedOrder.deliveredAt = now;
  }

  const auditLog = createAuditLog(
    user,
    'PEDIDO_FINALIZADO',
    'Pedido',
    `Barista ${user.name} (${user.role}) avançou Pedido #${order.orderNumber} (${order.customerName}) de "${order.status}" para "${nextStatus}".`,
    order.id,
    order.status,
    nextStatus
  );

  return { updatedOrder, auditLog, nextStatus };
}

export interface OrderTrackingState {
  stepIndex: number; // 0: recebido, 1: preparando, 2: pronto, 3: entregue, -1: cancelado
  progressPercent: number; // 15, 50, 85, 100, or 0 for cancelado
  isActive: boolean; // true for recebido, preparando, pronto
  isCanceled: boolean;
  badgeLabel: string;
  headline: string;
  description: string;
}

/**
 * Calcula estado visual e mensagens de acompanhamento em tempo real do pedido para o cliente.
 */
export function getOrderTrackingState(
  order: Pick<Order, 'status' | 'consumptionType' | 'tableOrTakeaway' | 'orderNumber'>
): OrderTrackingState {
  const num = order.orderNumber ? String(order.orderNumber).padStart(4, '0') : '----';
  const locationText = (order.tableOrTakeaway || '').trim();
  const isTable =
    order.consumptionType === 'MESA' ||
    (!order.consumptionType && locationText.toLowerCase().includes('mesa'));

  if (order.status === 'recebido') {
    return {
      stepIndex: 0,
      progressPercent: 15,
      isActive: true,
      isCanceled: false,
      badgeLabel: 'Pedido Recebido',
      headline: 'Pedido na fila do barista',
      description: 'Recebemos o seu pedido e ele já está na fila para iniciar o preparo.',
    };
  }

  if (order.status === 'preparando') {
    return {
      stepIndex: 1,
      progressPercent: 50,
      isActive: true,
      isCanceled: false,
      badgeLabel: 'Em Preparo',
      headline: 'Barista preparando seu pedido',
      description: 'Cada item está sendo preparado na hora com todo cuidado.',
    };
  }

  if (order.status === 'pronto') {
    let description = `Pode retirar no balcão apresentando o número #${num}.`;
    if (isTable) {
      description = `Já estamos levando o pedido #${num} até ${locationText || 'sua mesa'}.`;
    } else if (order.consumptionType === 'DELIVERY') {
      description = `O pedido #${num} está embalado e pronto para sair para entrega.`;
    }

    return {
      stepIndex: 2,
      progressPercent: 85,
      isActive: true,
      isCanceled: false,
      badgeLabel: 'Pronto!',
      headline: 'Seu pedido está pronto!',
      description,
    };
  }

  if (order.status === 'entregue') {
    return {
      stepIndex: 3,
      progressPercent: 100,
      isActive: false,
      isCanceled: false,
      badgeLabel: 'Entregue',
      headline: 'Pedido entregue!',
      description: 'Esperamos que aproveite! Obrigado por escolher o Aroma.',
    };
  }

  return {
    stepIndex: -1,
    progressPercent: 0,
    isActive: false,
    isCanceled: true,
    badgeLabel: 'Cancelado',
    headline: 'Pedido cancelado',
    description: 'Este pedido foi cancelado. Se tiver dúvidas, fale com nossa equipe no balcão.',
  };
}

export interface MostOrderedProductEntry {
  product: Product;
  totalQuantityOrdered: number;
  ordersCount: number;
  totalRevenue: number;
}

/**
 * Retorna os produtos mais pedidos com base em pedidos reais não cancelados.
 * Produtos recém-cadastrados (sem nenhum pedido) não entram na listagem.
 */
export function getMostOrderedProducts(
  orders: Order[],
  products: Product[],
  options?: {
    limit?: number;
    excludeProductIds?: string[];
  }
): MostOrderedProductEntry[] {
  const limit = options?.limit ?? 3;
  const excludeSet = new Set(options?.excludeProductIds ?? []);

  const statsByProduct = new Map<
    string,
    { totalQuantityOrdered: number; ordersCount: number; totalRevenue: number }
  >();

  for (const order of orders) {
    if (order.status === 'cancelado') continue;

    const seenProductsInOrder = new Set<string>();
    for (const item of order.items) {
      const qty = Number(item.quantity) || 0;
      if (qty <= 0) continue;

      const revenue =
        typeof item.subtotal === 'number' && Number.isFinite(item.subtotal)
          ? item.subtotal
          : (Number(item.unitPrice) || 0) * qty;

      const current = statsByProduct.get(item.productId) || {
        totalQuantityOrdered: 0,
        ordersCount: 0,
        totalRevenue: 0,
      };

      current.totalQuantityOrdered += qty;
      current.totalRevenue += revenue;
      if (!seenProductsInOrder.has(item.productId)) {
        current.ordersCount += 1;
        seenProductsInOrder.add(item.productId);
      }

      statsByProduct.set(item.productId, current);
    }
  }

  const eligibleEntries: MostOrderedProductEntry[] = [];

  for (const product of products) {
    if (product.status !== 'ativo') continue;
    if (excludeSet.has(product.id)) continue;

    const stats = statsByProduct.get(product.id);
    if (!stats || stats.totalQuantityOrdered <= 0) continue;

    eligibleEntries.push({
      product,
      totalQuantityOrdered: stats.totalQuantityOrdered,
      ordersCount: stats.ordersCount,
      totalRevenue: stats.totalRevenue,
    });
  }

  eligibleEntries.sort((a, b) => {
    if (b.totalQuantityOrdered !== a.totalQuantityOrdered) {
      return b.totalQuantityOrdered - a.totalQuantityOrdered;
    }
    if (b.ordersCount !== a.ordersCount) {
      return b.ordersCount - a.ordersCount;
    }
    if (b.totalRevenue !== a.totalRevenue) {
      return b.totalRevenue - a.totalRevenue;
    }
    const createdCmp = (a.product.createdAt || '').localeCompare(b.product.createdAt || '');
    if (createdCmp !== 0) {
      return createdCmp;
    }
    return a.product.name.localeCompare(b.product.name, 'pt-BR');
  });

  return eligibleEntries.slice(0, Math.max(0, limit));
}

