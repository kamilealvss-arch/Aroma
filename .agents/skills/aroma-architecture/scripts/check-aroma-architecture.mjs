#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const STRICT_MODE = process.argv.includes('--strict');

const results = [];

function addResult(level, rule, message) {
  results.push({ level, rule, message });
}

function toPosix(filePath) {
  return path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
}

function walkFiles(relDir, extensions = ['.ts', '.tsx']) {
  const fullDir = path.join(ROOT_DIR, relDir);
  if (!fs.existsSync(fullDir)) return [];

  const collected = [];
  const stack = [fullDir];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') {
        continue;
      }
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
        collected.push(fullPath);
      }
    }
  }

  return collected.sort();
}

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

function extractImports(source) {
  const imports = [];
  const staticRe = /^\s*import\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
  const dynamicRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

  for (const match of source.matchAll(staticRe)) {
    imports.push(match[1]);
  }
  for (const match of source.matchAll(dynamicRe)) {
    imports.push(match[1]);
  }
  return imports;
}

// 1. Pureza de shared/
function checkSharedPurity() {
  const sharedFiles = walkFiles('shared');
  const violations = [];

  for (const file of sharedFiles) {
    const rel = toPosix(file);
    const isTest = rel.endsWith('.test.ts');
    const raw = readText(file);
    const stripped = stripComments(raw);
    const imports = extractImports(stripped);

    for (const imp of imports) {
      if (
        imp === 'react' ||
        imp.startsWith('react/') ||
        imp === 'express' ||
        imp === '@prisma/client' ||
        imp.includes('backend/') ||
        imp.includes('frontend/') ||
        imp.startsWith('@backend') ||
        imp.startsWith('@frontend') ||
        (!isTest && imp.startsWith('node:'))
      ) {
        violations.push(`${rel}: import proibido "${imp}"`);
      }
    }

    if (/\b(window|document|localStorage)\b/.test(stripped) || /\bfetch\s*\(/.test(stripped)) {
      violations.push(`${rel}: acesso proibido a DOM/Storage/fetch em shared/`);
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'shared-purity', violations.join('; '));
  } else {
    addResult('PASS', 'shared-purity', `shared/ limpo (${sharedFiles.length} arquivos verificados)`);
  }
}

// 2. Isolamento entre Backend/API e Frontend
function checkCrossLayerIsolation() {
  const backendFiles = [...walkFiles('backend'), ...walkFiles('api')];
  const frontendFiles = walkFiles('frontend/src');
  const violations = [];

  for (const file of backendFiles) {
    const rel = toPosix(file);
    const imports = extractImports(stripComments(readText(file)));
    for (const imp of imports) {
      if (imp.includes('frontend/') || imp.startsWith('@frontend') || imp.startsWith('@/components')) {
        violations.push(`${rel}: backend/api importando frontend ("${imp}")`);
      }
    }
  }

  for (const file of frontendFiles) {
    const rel = toPosix(file);
    const imports = extractImports(stripComments(readText(file)));
    for (const imp of imports) {
      if (
        imp.includes('backend/') ||
        imp.startsWith('@backend') ||
        imp.includes('/api/index') ||
        imp === '@prisma/client'
      ) {
        violations.push(`${rel}: frontend importando camada de servidor/Prisma ("${imp}")`);
      }
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'cross-layer-isolation', violations.join('; '));
  } else {
    addResult('PASS', 'cross-layer-isolation', 'Fronteira backend/api <-> frontend/src preservada');
  }
}

// 3. services/ e utils/ do frontend não importam components/
function checkServicesUtilsIsolation() {
  const files = [...walkFiles('frontend/src/services'), ...walkFiles('frontend/src/utils')];
  const violations = [];

  for (const file of files) {
    const rel = toPosix(file);
    const imports = extractImports(stripComments(readText(file)));
    for (const imp of imports) {
      if (imp.includes('components/') || imp.startsWith('@/components')) {
        violations.push(`${rel}: import proibido de UI ("${imp}")`);
      }
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'services-utils-isolation', violations.join('; '));
  } else {
    addResult('PASS', 'services-utils-isolation', 'services/ e utils/ isolados de components/');
  }
}

// 4. Gateway único de HTTP no frontend
function checkSingleHttpGateway() {
  const frontendFiles = walkFiles('frontend/src');
  const violations = [];

  for (const file of frontendFiles) {
    const rel = toPosix(file);
    if (rel === 'frontend/src/services/api.ts') continue;
    const stripped = stripComments(readText(file));
    if (/\bfetch\s*\(/.test(stripped)) {
      violations.push(`${rel}: chamada direta a fetch() fora de services/api.ts`);
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'single-http-gateway', violations.join('; '));
  } else {
    addResult('PASS', 'single-http-gateway', 'Todas as chamadas HTTP passam por frontend/src/services/api.ts');
  }
}

// 5. Zero credenciais hardcoded em arquivos versionados
function checkNoHardcodedCredentials() {
  const files = [
    ...walkFiles('api'),
    ...walkFiles('backend'),
    ...walkFiles('frontend/src'),
    ...walkFiles('prisma', ['.ts', '.prisma']),
    ...walkFiles('shared'),
  ];
  const violations = [];
  const poolerSecretRe = /postgres\.[a-z0-9]+:[^@\s'"]+@[^/\s'"]*pooler\.supabase\.com/i;
  const sbSecretRe = /sb_secret_[A-Za-z0-9_-]{10,}/;

  for (const file of files) {
    const rel = toPosix(file);
    const content = readText(file);
    if (poolerSecretRe.test(content)) {
      violations.push(`${rel}: URL de conexão Supabase hardcoded detectada`);
    }
    if (sbSecretRe.test(content)) {
      violations.push(`${rel}: chave sb_secret_ hardcoded detectada`);
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'no-hardcoded-secrets', violations.join('; '));
  } else {
    addResult('PASS', 'no-hardcoded-secrets', 'Nenhuma credencial Supabase hardcoded no código-fonte');
  }
}

// 6. Guardrails de Egress, Polling e Regras de Negócio
function checkEgressAndBusinessGuardrails() {
  const violations = [];

  // 6a. Sem middleware global de sync em backend/app.ts
  const appTsPath = path.join(ROOT_DIR, 'backend/app.ts');
  if (fs.existsSync(appTsPath)) {
    const strippedApp = stripComments(readText(appTsPath));
    if (/router\.use\s*\([\s\S]*?(ensureSynced|initFromPostgres)/.test(strippedApp)) {
      violations.push('backend/app.ts: middleware global router.use executando sync detectado');
    }
  }

  // 6b. Polling em App.tsx deve checar document.hidden, usar getLiveSync e não chamar getProducts dentro de setInterval
  const appTsxPath = path.join(ROOT_DIR, 'frontend/src/App.tsx');
  if (fs.existsSync(appTsxPath)) {
    const strippedAppTsx = stripComments(readText(appTsxPath));
    if (!strippedAppTsx.includes('document.hidden')) {
      violations.push('frontend/src/App.tsx: polling sem verificação de visibilidade document.hidden');
    }
    if (!strippedAppTsx.includes('getLiveSync')) {
      violations.push('frontend/src/App.tsx: ausência de uso de api.getLiveSync()');
    }
    const intervalBlocks = strippedAppTsx.match(/setInterval\s*\([\s\S]{0,350}?\)/g) || [];
    for (const block of intervalBlocks) {
      if (block.includes('getProducts')) {
        violations.push('frontend/src/App.tsx: setInterval chamando getProducts() diretamente');
      }
    }
  }

  // 6c. Nenhum componente pode fazer polling de API via setInterval
  const componentFiles = walkFiles('frontend/src/components');
  for (const file of componentFiles) {
    const rel = toPosix(file);
    const stripped = stripComments(readText(file));
    const intervalMatches = stripped.match(/setInterval\s*\([\s\S]{0,300}?\}/g) || [];
    for (const block of intervalMatches) {
      if (/\bapi\./.test(block)) {
        violations.push(`${rel}: polling com api.* dentro de setInterval em componente`);
      }
    }
  }

  // 6d. Sem adicionais automáticos fallback em ProductDetailModal.tsx
  const detailModalPath = path.join(ROOT_DIR, 'frontend/src/components/ProductDetailModal.tsx');
  if (fs.existsSync(detailModalPath)) {
    const strippedDetail = stripComments(readText(detailModalPath));
    if (/\b(COFFEE_ADDONS|FOOD_ADDONS)\b/.test(strippedDetail)) {
      violations.push('frontend/src/components/ProductDetailModal.tsx: constantes COFFEE_ADDONS/FOOD_ADDONS automáticas detectadas');
    }
  }

  if (violations.length > 0) {
    addResult('FAIL', 'egress-and-invariants', violations.join('; '));
  } else {
    addResult('PASS', 'egress-and-invariants', 'Guardrails de Egress, polling adaptativo e adicionais configuráveis OK');
  }
}

// 7. Dívida Técnica Legada Catalogada (WARN por padrão, FAIL em --strict ou se surgir arquivo novo)
function checkLegacyDebtAllowlists() {
  const componentFiles = walkFiles('frontend/src/components');

  // 7a. Componentes importando ../services/api
  const allowedApiImports = new Set([
    'frontend/src/components/AuditView.tsx',
    'frontend/src/components/ReportsView.tsx',
  ]);
  const apiLegacyFound = [];
  const apiNewViolations = [];

  for (const file of componentFiles) {
    const rel = toPosix(file);
    const imports = extractImports(stripComments(readText(file)));
    if (imports.some((imp) => imp.includes('services/api'))) {
      if (allowedApiImports.has(rel)) apiLegacyFound.push(rel);
      else apiNewViolations.push(rel);
    }
  }

  if (apiNewViolations.length > 0) {
    addResult('FAIL', 'component-api-import', `Novos componentes importando services/api diretamente: ${apiNewViolations.join(', ')}`);
  } else if (apiLegacyFound.length > 0) {
    addResult('WARN', 'component-api-import', `Dívida legada catalogada (import de api em componente): ${apiLegacyFound.join(', ')}`);
  } else {
    addResult('PASS', 'component-api-import', 'Nenhum componente importa services/api diretamente');
  }

  // 7b. Componentes acessando localStorage diretamente
  const allowedLocalStorage = new Set([
    'frontend/src/components/ProductModal.tsx',
  ]);
  const lsLegacyFound = [];
  const lsNewViolations = [];

  for (const file of componentFiles) {
    const rel = toPosix(file);
    const stripped = stripComments(readText(file));
    if (/\blocalStorage\b/.test(stripped)) {
      if (allowedLocalStorage.has(rel)) lsLegacyFound.push(rel);
      else lsNewViolations.push(rel);
    }
  }

  if (lsNewViolations.length > 0) {
    addResult('FAIL', 'component-localstorage', `Novos componentes acessando localStorage diretamente: ${lsNewViolations.join(', ')}`);
  } else if (lsLegacyFound.length > 0) {
    addResult('WARN', 'component-localstorage', `Dívida legada catalogada (localStorage em componente): ${lsLegacyFound.join(', ')}`);
  } else {
    addResult('PASS', 'component-localstorage', 'Nenhum componente acessa localStorage diretamente');
  }

  // 7c. Arquivos monolíticos (> 1000 linhas)
  const allowedLargeFiles = new Set([
    'frontend/src/components/ProductModal.tsx',
    'frontend/src/components/ClientMenuView.tsx',
    'frontend/src/components/StockView.tsx',
    'frontend/src/components/ProductsView.tsx',
    'frontend/src/components/ReportsView.tsx',
    'backend/db/db.ts',
  ]);
  const allAppFiles = [...walkFiles('frontend/src'), ...walkFiles('backend')];
  const largeLegacyFound = [];
  const largeNewViolations = [];

  for (const file of allAppFiles) {
    const rel = toPosix(file);
    const lineCount = readText(file).split(/\r?\n/).length;
    if (lineCount > 1000) {
      if (allowedLargeFiles.has(rel)) largeLegacyFound.push(`${rel} (${lineCount}L)`);
      else largeNewViolations.push(`${rel} (${lineCount}L)`);
    }
  }

  if (largeNewViolations.length > 0) {
    addResult('FAIL', 'monolithic-file-size', `Novos arquivos excedendo 1.000 linhas: ${largeNewViolations.join(', ')}`);
  } else if (largeLegacyFound.length > 0) {
    addResult('WARN', 'monolithic-file-size', `Arquivos monolíticos legados (>1.000L): ${largeLegacyFound.join(', ')}`);
  } else {
    addResult('PASS', 'monolithic-file-size', 'Todos os arquivos abaixo de 1.000 linhas');
  }
}

checkSharedPurity();
checkCrossLayerIsolation();
checkServicesUtilsIsolation();
checkSingleHttpGateway();
checkNoHardcodedCredentials();
checkEgressAndBusinessGuardrails();
checkLegacyDebtAllowlists();

let passCount = 0;
let warnCount = 0;
let failCount = 0;

for (const r of results) {
  const effectiveLevel = STRICT_MODE && r.level === 'WARN' ? 'FAIL' : r.level;
  if (effectiveLevel === 'PASS') passCount++;
  else if (effectiveLevel === 'WARN') warnCount++;
  else failCount++;

  console.log(`[${effectiveLevel}] (${r.rule}) ${r.message}`);
}

console.log(
  `\nResumo Aroma Architecture (${STRICT_MODE ? 'strict' : 'standard'}): ${passCount} PASS, ${warnCount} WARN, ${failCount} FAIL`
);

if (failCount > 0) {
  process.exit(1);
}
