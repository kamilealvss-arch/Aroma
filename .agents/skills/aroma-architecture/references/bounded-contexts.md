# Bounded Contexts e Mapa Arquitetural — Aroma

Documento de referência vinculado à skill [Aroma Architecture](../SKILL.md).

---

## 1. Mapa de Bounded Contexts do Aroma

| Bounded Context | Responsabilidade de Negócio | Frontend (`frontend/src/`) | Backend / Serverless | Tabelas Prisma |
| :--- | :--- | :--- | :--- | :--- |
| **`catalog`** | Catálogo administrativo, preços/custos, tamanhos, adicionais, combos, especial da semana, banner, categorias/subcategorias e exclusão lógica | `components/ProductsView.tsx`, `components/ProductModal.tsx`, `components/ComboBuilderModal.tsx`, `components/CategoryManagerModal.tsx`, `utils/categoryConfig.ts` | `backend/app.ts` (`/products*`), `backend/db/db.ts` (`createProduct`, `updateProduct`, `softDeleteProduct`, `restoreProduct`) | `Product`, `ProductSize`, `ProductAddon` |
| **`menu-checkout`** | Cardápio digital do cliente, navegação por categorias/subcategorias, personalização de item, carrinho, comprovante e finalização de pedido | `components/ClientMenuView.tsx`, `components/ProductDetailModal.tsx`, `components/OrderReceiptModal.tsx`, `components/Sidebar.tsx` | `backend/app.ts` (`GET /products`, `POST /orders`, `GET /sync/live`) | `Product`, `ProductSize`, `ProductAddon`, `Order`, `OrderItem` |
| **`orders-kanban`** | Fila do barista, acompanhamento em tempo real, cronômetro de preparo, drag-and-drop e avanço de status | `components/KanbanView.tsx`, `components/ui/kanban-board.tsx`, `utils/sound.ts` | `backend/app.ts` (`/orders`, `/orders/:id/status`, `/sync/live`), `shared/logic/cafeRules.ts` (`classifyOrdersForKanban`, `advanceOrderStatusWithAudit`) | `Order`, `OrderItem`, `AuditLog` |
| **`inventory`** | Controle de estoque de produtos acabados, baixa automática por venda/combo, insumos e alertas de estoque baixo/esgotado | `components/StockView.tsx`, `components/icons/IngredientsBasketIcon.tsx` | `backend/app.ts` (`/products/:id/stock`, `/stock/alerts`, `/ingredients*`), `shared/logic/cafeRules.ts` (`checkStockAlerts`, `deductStockForOrder`) | `Product`, `Ingredient`, `AuditLog` |
| **`analytics-reports`** | Dashboard diário (receita, lucro, ticket médio, últimos 7 dias), relatório de vendas por período, Curva ABC e fidelidade de clientes | `components/DashboardView.tsx`, `components/ReportsView.tsx` | `backend/app.ts` (`/dashboard`, `/reports/*`), `shared/logic/cafeRules.ts` (`calculateDailyMetrics`, `generateSalesReport`, `generateABCCurveReport`, `generateCustomerReport`) | `Order`, `OrderItem`, `Product` |
| **`audit-users`** | Troca de perfil operacional (Administrador, Sub-gerente, Barista / Caixa), rastreio de ações e consulta de logs de auditoria | `components/AuditView.tsx`, `components/Sidebar.tsx`, `App.tsx` | `backend/app.ts` (`/users`, `/currentUser`, `/switchUser`, `/audit-logs`), `shared/logic/cafeRules.ts` (`createAuditLog`) | `User`, `AuditLog` |
| **`media-storage`** | Recorte de fundo por IA/visão computacional, centralização de cutout, compressão WebP/JPEG e upload para bucket público no Supabase Storage | `utils/imageProcessing.ts`, `components/GourmetCutoutImage.tsx`, `services/api.ts` (`compressDataUrlIfLarge`) | `backend/services/storage.ts` (`processProductImagesForStorage`, `uploadDataUrlIfConfigured`), `backend/app.ts` (`/health-db`) | Supabase Storage (`product-images`) + URLs em `Product` |
| **`shared`** | Shared Kernel (contratos de tipo, regras puras, testes, gateway HTTP e utilitários globais) | `services/api.ts`, `App.tsx`, `index.css` | `shared/types/index.ts`, `shared/logic/cafeRules.ts`, `backend/db/prisma.ts` | Transversal |

---

## 2. Mapa de Rotas HTTP (`/api/*`) e Escopo de Sync

Todas as rotas estão registradas em [backend/app.ts](../../../../backend/app.ts) (montadas em `/api` e `/`) e servidas tanto por [backend/server.ts](../../../../backend/server.ts) quanto por [api/index.ts](../../../../api/index.ts):

| Método e Rota | Sincronização Executada | Trafega Imagens? | Observação |
| :--- | :--- | :--- | :--- |
| `GET /users`, `GET /currentUser`, `POST /switchUser` | `db.syncUsers()` (TTL 5 min) | Não | Gestão de perfil ativo |
| `GET /products` | `db.syncProductsFull()` (TTL 1 min + check `aggregate`) | Sim (se alterou) | Responde `ETag` e `304 Not Modified` |
| `POST /products` | `syncUsers` + `syncProductsMetadata` | Upload p/ Storage | Converte Base64 em URL quando Storage configurado |
| `PUT /products/:id` | `syncUsers` + `syncProductsMetadata` | Opcional | Só sobrescreve imagem se enviada no payload |
| `DELETE /products/:id`, `POST /products/:id/restore`, `POST /products/:id/stock` | `syncUsers` + `syncProductsMetadata` | Não | Exclusão lógica (`status: 'inativo'`), reativação e estoque |
| `GET /stock/alerts` | `db.syncProductsMetadata()` | Não | Alertas críticos e de atenção |
| `GET /ingredients`, `POST /ingredients`, `POST /ingredients/:id/stock` | `db.syncIngredients()` (TTL 1 min) | Não | Insumos e matérias-primas |
| `GET /orders` | `db.syncOrders()` (TTL 8 s, máx. 200) | Não | Lista ordenada por `createdAt desc` |
| `POST /orders` | `syncUsers` + `syncProductsMetadata` + `syncOrders(true)` | Não | Baixa estoque e atualiza apenas produtos alterados |
| `PATCH /orders/:id/status` | `syncUsers` + `syncOrders` | Não | Atualiza coluna do Kanban + timestamps |
| `GET /sync/live` | `syncOrders` + `syncProductsMetadata` | **Não** | Endpoint único de polling contínuo (`orders`, `dashboard`, `productsMeta`) |
| `GET /dashboard`, `GET /reports/abc-curve` | `syncOrders` + `syncProductsMetadata` | Não | Métricas e Curva ABC |
| `GET /reports/sales`, `GET /reports/customers` | `syncOrders` | Não | Relatórios financeiros e clientes |
| `GET /audit-logs` | `db.syncAuditLogs()` (TTL 15 s, máx. 200) | Não | Filtros por `type` e `search` |
| `GET /health-db` | `db.ensurePostgresConnection()` + `prisma.product.count()` | Não | Diagnóstico de PostgreSQL e Storage |
| `POST /reset-demo` | `db.resetToDefaults()` | N/A | Restaura estado em memória para demonstração |

---

## 3. Modelo de Dados Prisma / Supabase e Convenções

Definido em [prisma/schema.prisma](../../../../prisma/schema.prisma):

- **Tabelas (`PascalCase`):** `User`, `Product`, `ProductSize`, `ProductAddon`, `Ingredient`, `Order`, `OrderItem`, `AuditLog`.
- **Relações e Integridade Referencial:**
  - `ProductSize.productId` e `ProductAddon.productId` usam `onDelete: Cascade` ao apagar `Product`.
  - `OrderItem.orderId` usa `onDelete: Cascade` ao apagar `Order`.
  - `OrderItem.productId` referencia `Product.id` **sem cascade**, garantindo a integridade do histórico de vendas e reforçando o requisito de exclusão lógica (`Product.status = 'inativo'`).
- **Prefixos de IDs:** gerados via `generateUniqueId` (`usr_`, `prod_`, `ing_`, `ord_`, `aud_`) ou `cuid()` para sub-itens (`ProductSize`, `ProductAddon`, `OrderItem`).

---

## 4. Dívida Técnica Legada Catalogada (Migrar Gradualmente)

Os pontos abaixo já existiam no repositório e geram `[WARN]` no validador padrão (e `[FAIL]` em `--strict`). **Não replique esses padrões em código novo**:

1. **Componentes UI importando o cliente HTTP `api` diretamente:**
   - `frontend/src/components/AuditView.tsx`
   - `frontend/src/components/ReportsView.tsx`
   - *Ação futura:* mover o fetch de logs e relatórios para handlers em `frontend/src/App.tsx` ou hooks dedicados fora de `components/`.
2. **Acesso direto a `localStorage` dentro de componente UI:**
   - `frontend/src/components/ProductModal.tsx` (`getStoredWeeklySpecialBannerBg` / `saveStoredWeeklySpecialBannerBg`).
   - *Ação futura:* extrair a persistência de banner para `frontend/src/utils/` (como já foi feito com `categoryConfig.ts`) ou persistir no backend.
3. **Campos de produto apenas em memória/localStorage fora do schema Prisma:**
   - `isCombo`, `comboItems`, `originalComboPrice`, `discountPercentage` e `isWeeklySpecial` são preservados em memória em `backend/db/db.ts` e em `localStorage` overrides em `frontend/src/services/api.ts` porque ainda não possuem colunas em `prisma/schema.prisma`.
   - *Ação futura:* adicionar colunas/relacionamentos no `schema.prisma` para persistir combos e destaque da semana entre instâncias/restarts.
4. **Arquivos monolíticos (> 1.000 linhas):**
   - `frontend/src/components/ProductModal.tsx`
   - `frontend/src/components/ClientMenuView.tsx`
   - `frontend/src/components/StockView.tsx`
   - `frontend/src/components/ProductsView.tsx`
   - `frontend/src/components/ReportsView.tsx`
   - `backend/db/db.ts`
   - *Ação futura:* fatiar por subcomponentes/repositórios ao realizar manutenções estruturais nesses arquivos.
