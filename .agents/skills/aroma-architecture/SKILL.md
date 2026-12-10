---
name: aroma-architecture
description: >-
  Enforces and guides the pragmatic DDD-Lite architecture, Prisma/Supabase egress
  and Storage guardrails, and core business invariants across the Aroma codebase
  (shared kernel, Express/Vercel backend, Prisma schema, and React/Vite frontend).
  Use whenever creating features, routes, components, services, schema changes,
  refactoring existing code, or reviewing PRs in the Aroma repository.
---

# Arquitetura e Padrões — Aroma (DDD-Lite + Guardrails Supabase/Vercel)

Esta skill define as regras arquiteturais oficiais do **Aroma** (gestão de cafeteria, cardápio digital, estoque, Kanban de barista, relatórios e auditoria). Use este guia como critério obrigatório ao criar funcionalidades, endpoints, alterações no Prisma, componentes React, refatorações ou revisões de Pull Request.

---

## 1. Objetivo e Camadas (DDD-Lite Pragmático)

O projeto é um monorepo TypeScript unificado em `shared/`, `prisma/`, `backend/`, `api/` e `frontend/src/`. Cada mudança deve respeitar **4 camadas** claras:

1. **Domínio & Shared Kernel (`shared/`):**
   - Contém contratos globais ([shared/types/index.ts](../../../shared/types/index.ts)), regras de negócio puras e cálculos ([shared/logic/cafeRules.ts](../../../shared/logic/cafeRules.ts)) e sua suíte de testes ([shared/logic/cafeRules.test.ts](../../../shared/logic/cafeRules.test.ts)).
   - **Proibido:** importar `react`, `express`, `@prisma/client`, `backend/`, `frontend/`, ou acessar `window`, `document`, `localStorage` e `fetch`.
2. **Persistência, Sync & Infra (`prisma/`, `backend/db/`, `backend/services/`):**
   - Gerencia schema e seed ([prisma/schema.prisma](../../../prisma/schema.prisma), [prisma/seed.ts](../../../prisma/seed.ts)), conexão Prisma ([backend/db/prisma.ts](../../../backend/db/prisma.ts)), cache/sincronização com fallback em memória ([backend/db/db.ts](../../../backend/db/db.ts)) e upload de imagens no Supabase Storage ([backend/services/storage.ts](../../../backend/services/storage.ts)).
   - Nunca importa nada da camada `frontend/`.
3. **Transporte HTTP & Paridade Render/Vercel (`backend/app.ts`, `backend/server.ts`, `api/index.ts`):**
   - Todas as rotas `/api/*` vivem em `createExpressApp()` dentro de [backend/app.ts](../../../backend/app.ts).
   - [backend/server.ts](../../../backend/server.ts) (Render / local) e [api/index.ts](../../../api/index.ts) (Vercel serverless) apenas expõem essa mesma instância Express.
   - Rotas validam entrada, acionam **somente o sync necessário para o domínio**, delegam lógica pura para `shared/logic/cafeRules.ts` e chamam `await db.flushPendingOps()` em mutações.
4. **Apresentação & Serviços Cliente (`frontend/src/`):**
   - [frontend/src/services/api.ts](../../../frontend/src/services/api.ts) é o **gateway único** de HTTP, cache ETag (`If-None-Match` / `304`), compressão de imagens e fallback local.
   - [frontend/src/utils/](../../../frontend/src/utils/) concentra utilitários puros/cliente (`categoryConfig.ts`, `imageProcessing.ts`, `sound.ts`) sem depender de `components/`.
   - [frontend/src/App.tsx](../../../frontend/src/App.tsx) centraliza estado global e polling adaptativo leve (`/api/sync/live`).
   - [frontend/src/components/](../../../frontend/src/components/) deve permanecer focado em UI, evitando `fetch` direto e lógica de domínio duplicada.

---

## 2. Regras Obrigatórias de Dependência

| Camada de Origem | Pode Importar | Proibido Importar |
| :--- | :--- | :--- |
| **`shared/`** | Outros arquivos em `shared/` (`node:*` apenas em `*.test.ts`) | `react`, `express`, `@prisma/client`, `backend/`, `frontend/`, DOM (`window`/`document`/`localStorage`), `fetch` |
| **`backend/` & `api/`** | `shared/`, `@prisma/client`, módulos internos de `backend/` | Qualquer arquivo de `frontend/` |
| **`frontend/src/services/` & `utils/`** | `shared/`, outros helpers em `frontend/src/utils/` | `frontend/src/components/`, `backend/`, `api/`, `@prisma/client` |
| **`frontend/src/components/`** | `shared/`, `frontend/src/utils/`, componentes auxiliares | `fetch(` direto, `backend/`, `api/`, `@prisma/client`; em código novo, não importar `api.ts` nem usar `localStorage` direto (mover para `App.tsx` / `services/` / `utils/`) |

### Regras Complementares

- **Fonte Única de Verdade (Single Source of Truth):** cálculos de métricas diárias, Curva ABC, fidelidade de clientes, baixa de estoque, classificação Kanban e formatação BRL devem residir em [shared/logic/cafeRules.ts](../../../shared/logic/cafeRules.ts) e ser reutilizados em frontend e backend.
- **Gateway Único de HTTP:** toda requisição ao backend no navegador passa por [frontend/src/services/api.ts](../../../frontend/src/services/api.ts).
- **Paridade Render & Vercel:** nunca crie rotas ou regras apenas em `backend/server.ts` ou `api/index.ts`; qualquer endpoint novo entra em [backend/app.ts](../../../backend/app.ts).

---

## 3. Convenções de Dados, Egress e Mídia (Prisma + Supabase)

### Modelo de Dados & Segurança
- Models Prisma em `PascalCase` e colunas em `camelCase` ([prisma/schema.prisma](../../../prisma/schema.prisma)); IDs prefixados via `generateUniqueId` (`usr_`, `prod_`, `ing_`, `ord_`, `aud_`).
- Usar `DATABASE_URL` (Transaction Pooler `:6543?pgbouncer=true`) + `DIRECT_URL` (Session/Direct `:5432`). Em ambiente `VERCEL`, [backend/db/prisma.ts](../../../backend/db/prisma.ts) garante `connection_limit=1`.
- **Zero credenciais hardcoded:** nunca commitar strings de conexão Supabase, senhas ou chaves `sb_secret_...` em código-fonte ou `.env` no Git.

### Guardrails Críticos de Egress & Storage (Supabase / Render / Vercel)
1. **Proibido middleware global de sync:** nunca recolocar `router.use(...)` chamando `ensureSynced` ou `initFromPostgres` em todas as rotas. Cada rota em [backend/app.ts](../../../backend/app.ts) chama apenas os métodos de sync do domínio necessário (`syncUsers`, `syncProductsMetadata`, `syncProductsFull`, `syncOrders`, `syncIngredients`, `syncAuditLogs`).
2. **Separação Metadados × Imagens:** `syncProductsMetadata()` usa `select` explícito **sem** `imageUrl` e `cutoutImageUrl`; `syncProductsFull()` consulta `prisma.product.aggregate` (`count` + `max(updatedAt)`) antes de baixar linhas completas.
3. **Escritas econômicas e seguras:** mutações de produto no Prisma devem usar `select: { id: true }`. Em `updateProduct()`, só incluir `imageUrl` ou `cutoutImageUrl` no `data` se vierem explicitamente no payload (evita apagar imagens em instância fria). Em `createOrder()`, atualizar no banco apenas os produtos cujo estoque mudou.
4. **ETag & Live Sync sem imagens:** `GET /api/products` responde com `ETag` e `304 Not Modified`. O polling contínuo do frontend usa exclusivamente `GET /api/sync/live` (sem imagens), com intervalo adaptativo (12 s no Kanban/pedido ativo, 30 s nas demais telas) e pausa imediata quando `document.hidden === true`.
5. **Mídia no Supabase Storage:** imagens Base64 enviadas pelo cliente são comprimidas antes do envio (`<= 60 KB`, máx. `600 px`, `WebP` com transparência ou `JPEG`) e enviadas pelo backend ao bucket público via [backend/services/storage.ts](../../../backend/services/storage.ts) (suportando chaves `sb_secret_` via header `apikey` e JWT legado via `Authorization: Bearer`).

### Regras Invioláveis de Negócio
- **Exclusão Lógica Obrigatória:** produtos desativados pela aplicação mudam `status` para `'inativo'` via `softDeleteProduct`, preservando integridade referencial de `OrderItem` e relatórios passados.
- **Baixa Automática de Estoque:** `createOrder` deduz estoque dos itens vendidos e dos componentes de combos via `deductStockForOrder`.
- **Auditoria Completa:** alterações de preço, ajustes de estoque, criação/desativação/reativação de produto e avanço de status no Kanban geram `AuditLog` com usuário e valores anterior/novo.
- **Sem Adicionais Automáticos:** `getProductAvailableAddons` retorna adicionais **apenas** quando `product.hasAddons` estiver ativo com itens cadastrados em `product.addons` (nunca injetar listas padrão implícitas).

Para consultar o mapa completo de contextos, rotas, tabelas Prisma e dívida técnica catalogada, leia [Bounded Contexts e Mapa Arquitetural](./references/bounded-contexts.md).

---

## 4. Fluxo Passo a Passo para Qualquer Mudança

1. **Identificar o Contexto e Camada:** consulte [bounded-contexts.md](./references/bounded-contexts.md) para localizar onde a regra, rota ou tela pertence.
2. **Isolar Regras Puras em `shared/`:** adicione ou atualize funções puras em [shared/logic/cafeRules.ts](../../../shared/logic/cafeRules.ts) e cubra com testes unitários em [shared/logic/cafeRules.test.ts](../../../shared/logic/cafeRules.test.ts).
3. **Atualizar Persistência e Rotas:** implemente a persistência em [backend/db/db.ts](../../../backend/db/db.ts) respeitando os guardrails de Egress/Storage e exponha em [backend/app.ts](../../../backend/app.ts) com sync escopado.
4. **Atualizar Cliente API & Interface:** exponha chamadas em [frontend/src/services/api.ts](../../../frontend/src/services/api.ts), mantenha helpers de configuração em `frontend/src/utils/` e conecte na UI sem `fetch` direto ou polling agressivo.
5. **Validar Arquitetura, Tipos, Testes e Build:**

```bash
node .agents/skills/aroma-architecture/scripts/check-aroma-architecture.mjs
```

Ao refatorar arquivos com dívida legada, valide também em modo estrito:

```bash
node .agents/skills/aroma-architecture/scripts/check-aroma-architecture.mjs --strict
```

Em seguida confirme:
- Typecheck: `npm run lint`
- Testes unitários: `npm test`
- Build de produção: `npm run build` *(ou `node ./node_modules/vite/bin/vite.js build` se o servidor local no Windows estiver travando o binário do Prisma durante o dev)*

---

## 5. Checklist de Anti-Patterns (Bloqueantes em Code Review)

- [ ] `shared/` importando `react`, `express`, `@prisma/client`, `backend/`, `frontend/` ou usando DOM/`fetch`
- [ ] `frontend/src/` importando `backend/`, `api/` ou `@prisma/client`, ou usando `fetch(` fora de `frontend/src/services/api.ts`
- [ ] `frontend/src/services/` ou `frontend/src/utils/` importando de `frontend/src/components/`
- [ ] Middleware global de sync em `backend/app.ts` ou polling chamando `getProducts` em loop sem checar `document.hidden`
- [ ] Credenciais, senhas de banco ou chaves `sb_secret_` hardcoded em código versionado
- [ ] Query de listagem periódica trazendo colunas pesadas (`imageUrl`, `cutoutImageUrl`) ou `update` sem `select: { id: true }`
- [ ] Nova regra de negócio duplicada em componente em vez de centralizada em `shared/logic/cafeRules.ts`
- [ ] Exclusão física de produto na UI rompendo histórico de `OrderItem` ou reintrodução de adicionais automáticos não configurados
