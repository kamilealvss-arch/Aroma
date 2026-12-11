import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Home,
  ChefHat,
  BarChart3,
  ShoppingCart,
  Coffee,
  Package,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  UtensilsCrossed,
  Cake,
  GlassWater,
  ArrowLeft,
} from 'lucide-react';
import { SystemUser, StockAlert, Product } from '../../../shared/types/index.ts';
import {
  getAllCategories,
  getAllSubcategoriesForCategory,
  CATEGORIES_UPDATED_EVENT,
} from '../utils/categoryConfig.ts';

export type AdminTabType = 'dashboard' | 'kanban' | 'products' | 'stock' | 'reports' | 'audit';

interface SidebarProps {
  currentView: 'admin' | 'client';
  onViewChange: (view: 'admin' | 'client') => void;
  adminTab: AdminTabType;
  onAdminTabChange: (tab: AdminTabType) => void;
  currentUser: SystemUser | null;
  users: SystemUser[];
  onSwitchUser: (userId: string) => void;
  alerts: StockAlert[];
  activeOrdersCount?: number;
  onResetDemo: () => void;
  clientCategory?: string;
  onClientCategoryChange?: (category: string) => void;
  clientSubcategory?: string;
  onClientSubcategoryChange?: (subcategory: string) => void;
  products?: Product[];
  onBackToAdmin?: () => void;
}

interface NavItemConfig {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  circleBg: string;
  activeText: string;
  badge?: number | string;
  badgeColor?: string;
  onClick: () => void;
  isActive: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onViewChange,
  adminTab,
  onAdminTabChange,
  currentUser,
  users,
  onSwitchUser,
  alerts,
  activeOrdersCount = 0,
  onResetDemo,
  clientCategory = 'HOME',
  onClientCategoryChange,
  clientSubcategory = 'ALL',
  onClientSubcategoryChange,
  products = [],
  onBackToAdmin,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const criticalCount = alerts.filter((a) => a.isOutOfStock).length;
  const warningCount = alerts.filter((a) => !a.isOutOfStock).length;
  const totalAlerts = criticalCount + warningCount;

  // Filtra apenas produtos ativos para contagens do cliente
  const activeProducts = products.filter((p) => p.status === 'ativo');
  const countForCategory = (cat: string) =>
    activeProducts.filter((p) => p.category === cat).length;

  // Itens de Navegação do Painel Administrativo
  const adminNavItems: NavItemConfig[] = [
    {
      id: 'dashboard',
      label: 'INÍCIO',
      icon: Home,
      circleBg: 'bg-[#924529]',
      activeText: 'text-[#924529]',
      badge: criticalCount > 0 ? criticalCount : undefined,
      badgeColor: 'bg-[#c68e5b] text-white',
      isActive: currentView === 'admin' && adminTab === 'dashboard',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('dashboard');
      },
    },
    {
      id: 'products',
      label: 'PRODUTOS',
      icon: Coffee,
      circleBg: 'bg-[#c68e5b]',
      activeText: 'text-[#924529]',
      isActive: currentView === 'admin' && adminTab === 'products',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('products');
      },
    },
    {
      id: 'kanban',
      label: 'COMANDAS',
      icon: ChefHat,
      circleBg: 'bg-[#7e8b60]',
      activeText: 'text-[#626d4a]',
      badge: activeOrdersCount > 0 ? activeOrdersCount : undefined,
      badgeColor: 'bg-[#7e8b60] text-white',
      isActive: currentView === 'admin' && adminTab === 'kanban',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('kanban');
      },
    },
    {
      id: 'reports',
      label: 'RELATÓRIOS',
      icon: BarChart3,
      circleBg: 'bg-[#820b28]',
      activeText: 'text-[#820b28]',
      isActive: currentView === 'admin' && adminTab === 'reports',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('reports');
      },
    },
    {
      id: 'client',
      label: 'CARDÁPIO',
      icon: ShoppingCart,
      circleBg: 'bg-[#c68e5b]',
      activeText: 'text-[#924529]',
      isActive: false,
      onClick: () => {
        onViewChange('client');
      },
    },
    {
      id: 'stock',
      label: 'ESTOQUE',
      icon: Package,
      circleBg: 'bg-[#924529]',
      activeText: 'text-[#924529]',
      badge: totalAlerts > 0 ? totalAlerts : undefined,
      badgeColor: 'bg-[#c68e5b] text-white',
      isActive: currentView === 'admin' && adminTab === 'stock',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('stock');
      },
    },
    {
      id: 'audit',
      label: 'AUDITORIA',
      icon: Shield,
      circleBg: 'bg-[#820b28]',
      activeText: 'text-[#820b28]',
      isActive: currentView === 'admin' && adminTab === 'audit',
      onClick: () => {
        onViewChange('admin');
        onAdminTabChange('audit');
      },
    },
  ];

  const [catVersion, setCatVersion] = useState(0);

  useEffect(() => {
    const handleCatSync = () => setCatVersion((v) => v + 1);
    window.addEventListener(CATEGORIES_UPDATED_EVENT, handleCatSync);
    return () => window.removeEventListener(CATEGORIES_UPDATED_EVENT, handleCatSync);
  }, []);

  const dynamicCategories = useMemo(
    () => getAllCategories(activeProducts),
    [activeProducts, catVersion]
  );

  const defaultNavCategoryMeta: Record<
    string,
    { label: string; icon: typeof Coffee; circleBg: string; activeText: string }
  > = {
    'Cafés Especiais': {
      label: 'CAFÉS',
      icon: Coffee,
      circleBg: 'bg-[#c68e5b]',
      activeText: 'text-[#924529]',
    },
    'Salgados Artesanais': {
      label: 'SALGADOS',
      icon: UtensilsCrossed,
      circleBg: 'bg-[#7e8b60]',
      activeText: 'text-[#626d4a]',
    },
    'Doces & Bolos': {
      label: 'DOCES',
      icon: Cake,
      circleBg: 'bg-[#820b28]',
      activeText: 'text-[#820b28]',
    },
    'Bebidas Geladas': {
      label: 'GELADOS',
      icon: GlassWater,
      circleBg: 'bg-[#7e8b60]',
      activeText: 'text-[#626d4a]',
    },
    'Combos & Brunch': {
      label: 'COMBOS',
      icon: Package,
      circleBg: 'bg-[#924529]',
      activeText: 'text-[#924529]',
    },
  };

  // Itens de Navegação Dinâmica do Cardápio Digital (quando currentView === 'client')
  const clientNavItems: NavItemConfig[] = [
    {
      id: 'HOME',
      label: 'INÍCIO',
      icon: Sparkles,
      circleBg: 'bg-[#924529]',
      activeText: 'text-[#924529]',
      badge: '★',
      badgeColor: 'bg-amber-400 text-stone-900',
      isActive: currentView === 'client' && (clientCategory === 'HOME' || !clientCategory),
      onClick: () => {
        onClientCategoryChange?.('HOME');
      },
    },
    ...dynamicCategories.map((catName) => {
      const preset = defaultNavCategoryMeta[catName];
      const fallbackLabel =
        catName.split(/\s+/)[0]?.slice(0, 12).toUpperCase() || catName.toUpperCase();
      return {
        id: catName,
        label: preset?.label || fallbackLabel,
        icon: preset?.icon || Coffee,
        circleBg: preset?.circleBg || 'bg-[#820b28]',
        activeText: preset?.activeText || 'text-[#820b28]',
        isActive: currentView === 'client' && clientCategory === catName,
        onClick: () => {
          onClientCategoryChange?.(catName);
        },
      };
    }),
  ];

  const navItems = currentView === 'client' ? clientNavItems : adminNavItems;

  const activeMobileItemRef = useRef<HTMLButtonElement | null>(null);
  const activeSubcategoryRef = useRef<HTMLButtonElement | null>(null);

  // Subcategorias disponíveis para a categoria ativa no cardápio do cliente
  const activeSubcategories = useMemo(() => {
    if (
      currentView !== 'client' ||
      !clientCategory ||
      clientCategory === 'HOME' ||
      clientCategory === 'ALL'
    ) {
      return [];
    }
    return getAllSubcategoriesForCategory(clientCategory, activeProducts);
  }, [currentView, clientCategory, activeProducts, catVersion]);

  useEffect(() => {
    if (activeMobileItemRef.current) {
      activeMobileItemRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [clientCategory, currentView, adminTab]);

  useEffect(() => {
    if (activeSubcategoryRef.current) {
      activeSubcategoryRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [clientSubcategory]);

  return (
    <>
      {/* ========================================================
          1. CABEÇALHO MOBILE SUPERIOR (md:hidden)
             NO CARDÁPIO: TOLDO VINHO COM BORDA ESCALOPADA E "Aroma" CENTRALIZADO
             INCLUI NAVBAR DE SUBCATEGORIAS QUANDO HOUVER
         ======================================================== */}
      {currentView === 'client' ? (
        <header className="md:hidden sticky top-0 z-30 bg-transparent select-none">
          <div className="relative z-20 drop-shadow-[0_3px_6px_rgba(130,11,40,0.22)]">
            <div className="relative bg-[#820b28] text-white px-4 pt-3.5 pb-2.5 flex items-center justify-center">
              <button
                type="button"
                onClick={onBackToAdmin || (() => onViewChange('admin'))}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 text-white/45 hover:text-white active:scale-95 transition cursor-pointer"
                aria-label="Voltar ao Painel Administrativo"
                title="Voltar ao Painel Administrativo"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onClientCategoryChange?.('HOME')}
                className="cursor-pointer focus:outline-none active:scale-95 transition-transform"
                aria-label="Ir para o início do Cardápio Aroma"
              >
                <span
                  className="block text-[34px] leading-none font-normal text-white tracking-wide"
                  style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
                >
                  Aroma
                </span>
              </button>
            </div>

            {/* Borda inferior em formato de toldo escalopado */}
            <div className="relative w-full h-[13px] -mt-[1px] overflow-hidden leading-none pointer-events-none">
              <svg
                className="w-full h-[13px] block"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="client-mobile-header-scallops"
                    width="26"
                    height="13"
                    patternUnits="userSpaceOnUse"
                  >
                    <path d="M 0,0 L 26,0 A 13,13 0 0,1 0,0 Z" fill="#820b28" />
                  </pattern>
                </defs>
                <rect width="100%" height="13" fill="url(#client-mobile-header-scallops)" />
              </svg>
            </div>
          </div>

          {/* ========================================================
              NAVBAR MOBILE DE SUBCATEGORIAS (Apenas quando no Cardápio e houver subcategorias)
             ======================================================== */}
          {activeSubcategories.length > 0 && (
            <div className="relative z-10 -mt-[13px] pt-[21px] pb-2 px-3 bg-white/95 backdrop-blur-xs text-stone-800 border-b border-stone-200/90 shadow-xs flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {/* Botão "Todos" */}
              <button
                type="button"
                ref={clientSubcategory === 'ALL' ? activeSubcategoryRef : null}
                onClick={() => onClientSubcategoryChange?.('ALL')}
                className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all duration-150 shrink-0 flex items-center space-x-1.5 cursor-pointer shadow-2xs ${
                  clientSubcategory === 'ALL'
                    ? 'bg-[#820b28] text-white shadow-sm ring-2 ring-[#820b28]/25 scale-[1.02]'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <span>Todos</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    clientSubcategory === 'ALL'
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {activeProducts.filter((p) => p.category === clientCategory).length}
                </span>
              </button>

              {/* Subcategorias da Categoria Ativa */}
              {activeSubcategories.map((sub) => {
                const count = activeProducts.filter(
                  (p) => p.category === clientCategory && p.subcategory === sub
                ).length;
                const isSubActive = clientSubcategory === sub;

                return (
                  <button
                    key={sub}
                    ref={isSubActive ? activeSubcategoryRef : null}
                    type="button"
                    onClick={() => onClientSubcategoryChange?.(sub)}
                    className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all duration-150 shrink-0 flex items-center space-x-1.5 cursor-pointer shadow-2xs ${
                      isSubActive
                        ? 'bg-[#820b28] text-white shadow-sm ring-2 ring-[#820b28]/25 scale-[1.02]'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    <span className="whitespace-nowrap">{sub}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isSubActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </header>
      ) : (
        <header className="md:hidden sticky top-0 z-30 bg-[#820b28] text-white shadow-md select-none">
          <div className="px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <img src="/logo.png" alt="Aroma" className="w-8 h-8 object-contain brightness-0 invert" />
              <span
                className="text-lg text-white font-normal tracking-tight"
                style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
              >
                Aroma
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <span className="text-[11px] font-bold block leading-none">{currentUser?.name || 'Admin'}</span>
                  <span className="text-[9px] text-white/70 block leading-tight">{currentUser?.role || ''}</span>
                </div>
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="p-1.5 bg-white/15 hover:bg-white/25 active:scale-95 rounded-full text-white transition cursor-pointer"
                  title="Reset / Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* ========================================================
          2. BARRA INFERIOR MOBILE ESTILO NOTCH CURVADO (md:hidden)
             FIXA NA TELA, TOTALMENTE VISÍVEL E SEM CORTAR O CÍRCULO ATIVO
         ======================================================== */}
      <nav
        className="md:hidden fixed bottom-2 inset-x-2 z-50 max-w-lg mx-auto select-none pointer-events-auto overflow-visible"
        aria-label="Navegação Inferior Mobile"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Container com pt-4 e overflow-visible para o círculo flutuante nunca ser cortado no topo */}
        <div className="relative pt-4 overflow-visible">
          <div className="relative bg-[#820b28] rounded-[24px] shadow-[0_10px_32px_rgba(130,11,40,0.5)] px-1 h-[60px] flex items-center justify-around w-full overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.isActive;

              if (active) {
                return (
                  <button
                    key={item.id}
                    ref={activeMobileItemRef}
                    type="button"
                    onClick={item.onClick}
                    className="relative flex-1 min-w-0 flex flex-col items-center justify-end h-full pb-1 cursor-pointer group focus:outline-none overflow-visible"
                    title={item.label}
                  >
                    {/* Recorte Curvo Suave (U-Notch) idêntico à referência */}
                    <svg
                      viewBox="0 0 68 25"
                      className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-[58px] h-[22px] pointer-events-none z-10 overflow-visible"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M 0,-1 L 68,-1 L 68,0 C 54,0 51,23 34,23 C 17,23 14,0 0,0 Z"
                        className="fill-[#fafaf9]"
                      />
                    </svg>

                    {/* Círculo Flutuante Elevado no Recorte com o Ícone Ativo (Sem corte) */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#820b28] border-[3px] border-[#fafaf9] text-white flex items-center justify-center shadow-lg z-20 transition-transform active:scale-90">
                      <Icon className="w-5 h-5 stroke-[2.2]" />
                      {item.badge !== undefined && (
                        <span
                          className={`absolute -top-1 -right-1 text-[8px] font-black min-w-3.5 h-3.5 px-0.5 rounded-full flex items-center justify-center ${
                            item.badgeColor || 'bg-amber-400 text-stone-900'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>

                    {/* Rótulo do Item Ativo */}
                    <span className="text-[8.5px] font-black uppercase text-white tracking-wider z-20 truncate max-w-full px-0.5 leading-tight text-center">
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex-1 min-w-0 flex flex-col items-center justify-center h-full py-1 text-white/75 hover:text-white transition-colors cursor-pointer group active:scale-95 focus:outline-none"
                  title={item.label}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5 stroke-[1.8] group-hover:scale-110 transition-transform" />
                    {item.badge !== undefined && (
                      <span
                        className={`absolute -top-1.5 -right-2 text-[8px] font-black min-w-3.5 h-3.5 px-0.5 rounded-full flex items-center justify-center ${
                          item.badgeColor || 'bg-amber-400 text-stone-900'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[8px] font-semibold text-white/70 group-hover:text-white mt-1 truncate max-w-full px-0.5 leading-tight text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ========================================================
          3. SIDEBAR LATERAL DESKTOP (hidden md:flex)
         ======================================================== */}
      <aside
        className="hidden md:flex sticky top-0 h-screen shrink-0 z-40 select-none bg-[#820b28]"
        aria-label="Menu Lateral"
      >
      {/* Barra Principal com recortes curvos para o item ativo */}
      <div
        className={`${
          isCollapsed ? 'w-[76px]' : 'w-[248px]'
        } bg-[#820b28] h-full flex flex-col justify-between transition-all duration-300 ease-in-out relative`}
      >
        {/* Botão de Expandir / Recolher na borda */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
          className="absolute -right-3 top-6 z-50 w-6 h-6 rounded-full bg-white border border-[#820b28] text-[#820b28] hover:text-[#631a09] flex items-center justify-center shadow-md transition-transform hover:scale-110"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Topo: Logo Grande da Marca e Título */}
        <div
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="pt-6 pb-2 px-2 flex flex-col items-center justify-center cursor-pointer group select-none"
          title="Clique para alternar tamanho da barra"
        >
          {/* Logo Original da Marca (Estática em repouso, expande suavemente no hover) */}
          <div className="w-full flex items-center justify-center py-1">
            <img
              src="/logo.png"
              alt="Aroma"
              className={`${
                isCollapsed
                  ? 'w-12 h-12 object-contain hover:scale-125 transition-transform duration-300 cursor-pointer'
                  : 'w-36 h-28 object-contain hover:scale-115 transition-transform duration-300 cursor-pointer'
              } drop-shadow-sm select-none brightness-0 invert`}
            />
          </div>

          {/* Nome da Marca abaixo da Logo */}
          {!isCollapsed && (
            <div className="text-center mt-1 px-4 flex flex-col items-center justify-center overflow-hidden">
              <img
                src="/aroma-text.png"
                alt="Aroma"
                className="w-28 h-auto object-contain select-none hover:scale-105 transition-transform duration-300 brightness-0 invert"
              />
            </div>
          )}
        </div>

        {/* Lista de Navegação com Recorte Curvo no Item Ativo */}
        <nav className="flex-1 flex flex-col justify-center space-y-1 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActive;

            if (active) {
              return (
                <div key={item.id} className="relative my-1">
                  {/* Curva Côncava Superior Direita */}
                  <span
                    className="pointer-events-none absolute -top-[20px] -right-[1px] w-[20px] h-[20px] bg-transparent rounded-br-[20px] shadow-[6px_6px_0_6px_#ffffff] z-10"
                    aria-hidden="true"
                  />
                  {/* Curva Côncava Inferior Direita */}
                  <span
                    className="pointer-events-none absolute -bottom-[20px] -right-[1px] w-[20px] h-[20px] bg-transparent rounded-tr-[20px] shadow-[6px_-6px_0_6px_#ffffff] z-10"
                    aria-hidden="true"
                  />

                  {/* Pílula do Item Ativo */}
                  <button
                    onClick={item.onClick}
                    title={isCollapsed ? item.label : undefined}
                    className="w-[calc(100%-8px)] ml-[10px] -mr-[2px] h-[56px] bg-white rounded-l-full relative z-20 flex items-center text-left transition-all"
                  >
                    {/* Círculo Colorido de Destaque */}
                    <div
                      className={`ml-[6px] w-[44px] h-[44px] rounded-full ${item.circleBg} flex items-center justify-center text-white shrink-0 shadow-md relative`}
                    >
                      <Icon className="w-5 h-5 stroke-[2.2]" />
                      {isCollapsed && item.badge !== undefined && (
                        <span
                          className={`absolute -top-1 -right-1 text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center ${
                            item.badgeColor || 'bg-white/20 text-white'
                          } shadow`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>

                    {/* Texto do Item Ativo */}
                    {!isCollapsed && (
                      <div className="ml-4 pr-4 flex items-center justify-between flex-1 overflow-hidden whitespace-nowrap">
                        <span
                          className={`text-[12px] font-bold tracking-[0.14em] uppercase ${item.activeText}`}
                        >
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                              item.badgeColor || 'bg-stone-200 text-stone-800'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                </div>
              );
            }

            return (
              <div key={item.id} className="relative">
                <button
                  onClick={item.onClick}
                  title={isCollapsed ? item.label : undefined}
                  className="w-full h-[50px] flex items-center text-white/70 hover:text-white transition-colors group"
                >
                  <div className="w-[76px] shrink-0 flex items-center justify-center relative">
                    <Icon className="w-5 h-5 stroke-[1.75] group-hover:scale-110 transition-transform" />
                    {isCollapsed && item.badge !== undefined && (
                      <span
                        className={`absolute top-0 right-4 text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center ${
                          item.badgeColor || 'bg-white/20 text-white'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {!isCollapsed && (
                    <div className="pr-5 flex items-center justify-between flex-1 overflow-hidden whitespace-nowrap">
                      <span className="text-[12px] font-medium tracking-[0.14em] uppercase text-white/80 group-hover:text-white">
                        {item.label}
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                            item.badgeColor || 'bg-white/20 text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Rodapé: Card Branco com Perfil e Botão Circular de Ação no topo */}
        {isCollapsed ? (
          <div className="pb-5 pt-3 px-2 flex flex-col items-center space-y-3">
            {/* Avatar compacto quando recolhido */}
            <div
              className="relative group cursor-pointer"
              title={
                currentView === 'client'
                  ? 'Cliente Gourmet (Cardápio Digital) - Clique para alternar perfil'
                  : `${currentUser?.name || 'Usuário'} (${currentUser?.role || ''}) - Clique para trocar`
              }
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ring-2 ring-white/40 group-hover:scale-105 transition ${
                  currentView === 'client'
                    ? 'bg-[#924529] text-white'
                    : 'bg-white text-[#820b28]'
                }`}
              >
                {currentView === 'client' ? (
                  'C'
                ) : currentUser?.name ? (
                  currentUser.name.charAt(0).toUpperCase()
                ) : (
                  'U'
                )}
              </div>
              <select
                value={currentView === 'client' ? 'usr_cliente' : currentUser?.id || ''}
                onChange={(e) => onSwitchUser(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                aria-label="Trocar usuário"
              >
                {currentView === 'client' ? (
                  <>
                    <option value="usr_cliente" className="bg-stone-900 text-white">
                      🛍️ Cliente (Cardápio Digital)
                    </option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} className="bg-stone-900 text-white">
                        👤 {u.name} ({u.role})
                      </option>
                    ))}
                  </>
                ) : (
                  <>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} className="bg-stone-900 text-white">
                        {u.name} ({u.role})
                      </option>
                    ))}
                    <option value="usr_cliente" className="bg-stone-900 text-white">
                      🛍️ Cliente (Cardápio Digital)
                    </option>
                  </>
                )}
              </select>
            </div>

            {/* Botão de Ação compacto */}
            {currentView === 'client' ? (
              <button
                type="button"
                onClick={onBackToAdmin || (() => onViewChange('admin'))}
                title="Voltar ao Painel Administrativo"
                className="w-10 h-10 rounded-full bg-white text-[#820b28] hover:bg-stone-100 flex items-center justify-center shadow-sm transition-transform hover:scale-105 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetDemo}
                title="Sair / Restaurar demonstração"
                className="w-10 h-10 rounded-full bg-white text-[#820b28] hover:bg-stone-100 flex items-center justify-center shadow-sm transition-transform hover:scale-105 cursor-pointer"
              >
                <LogOut className="w-4 h-4 stroke-[2.2]" />
              </button>
            )}
          </div>
        ) : (
          <div className="px-4 pb-5 pt-7">
            <div className="relative bg-white rounded-[26px] shadow-md">
              {/* Botão Circular Superior Recortado: Voltar ao Admin ou Sair/Reset */}
              {currentView === 'client' ? (
                <button
                  type="button"
                  onClick={onBackToAdmin || (() => onViewChange('admin'))}
                  title="Voltar ao Painel Administrativo"
                  className="absolute -top-5 left-1/2 -translate-x-1/2 z-20 w-11 h-11 rounded-full bg-white border-[5px] border-[#820b28] text-[#820b28] hover:bg-rose-50 hover:scale-105 transition-all flex items-center justify-center cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onResetDemo}
                  title="Sair / Restaurar dados de demonstração"
                  className="absolute -top-5 left-1/2 -translate-x-1/2 z-20 w-11 h-11 rounded-full bg-white border-[5px] border-[#820b28] text-[#820b28] hover:bg-rose-50 hover:scale-105 transition-all flex items-center justify-center cursor-pointer shadow-xs"
                >
                  <LogOut className="w-4 h-4 stroke-[2.2]" />
                </button>
              )}

              {/* Conteúdo Interno do Card Branco com seletor de Perfil */}
              <div
                className="relative overflow-hidden rounded-[26px] pt-7 pb-4 px-4 cursor-pointer group"
                title="Clique para alternar o perfil (Auditoria / Cardápio)"
              >
                {/* Semicírculo decorativo suave no canto inferior esquerdo */}
                <div
                  className="pointer-events-none absolute -bottom-6 -left-4 w-36 h-24 bg-[#820b28]/[0.06] rounded-t-full transition-transform duration-300 group-hover:scale-105"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-end justify-between gap-2">
                  {/* Lado Esquerdo: Avatar / Ícone + Nome do Perfil e Cargo */}
                  <div className="flex flex-col space-y-2 min-w-0">
                    {/* Avatar do Perfil */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold text-white shadow-xs transition-transform group-hover:scale-105 ${
                        currentView === 'client'
                          ? 'bg-[#924529]'
                          : currentUser?.role === 'Administrador'
                          ? 'bg-[#820b28]'
                          : currentUser?.role === 'Sub-gerente'
                          ? 'bg-[#7e8b60]'
                          : 'bg-[#924529]'
                      }`}
                    >
                      {currentView === 'client' ? (
                        'C'
                      ) : currentUser?.name ? (
                        currentUser.name.charAt(0).toUpperCase()
                      ) : (
                        'U'
                      )}
                    </div>

                    {/* Nome e Cargo */}
                    <div className="pt-0.5">
                      <div className="text-xs font-extrabold text-stone-900 leading-tight truncate">
                        {currentView === 'client'
                          ? 'Cliente Gourmet'
                          : currentUser?.name || 'Carregando...'}
                      </div>
                      <div className="text-[10px] font-semibold text-[#820b28] leading-tight mt-0.5">
                        {currentView === 'client'
                          ? 'Cardápio Digital'
                          : currentUser?.role || 'Perfil'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Select invisível sobre o card para permitir trocar de perfil ao clicar */}
                <select
                  value={currentView === 'client' ? 'usr_cliente' : currentUser?.id || ''}
                  onChange={(e) => onSwitchUser(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  aria-label="Trocar perfil"
                >
                  {currentView === 'client' ? (
                    <>
                      <option value="usr_cliente" className="bg-white text-stone-900 font-bold">
                        🛍️ Cliente (Cardápio Digital)
                      </option>
                      <optgroup label="Voltar ao Painel Administrativo">
                        {users.map((u) => (
                          <option key={u.id} value={u.id} className="bg-white text-stone-900">
                            👤 {u.name} ({u.role})
                          </option>
                        ))}
                      </optgroup>
                    </>
                  ) : (
                    <>
                      <optgroup label="Equipe do Café (Auditoria)">
                        {users.map((u) => (
                          <option key={u.id} value={u.id} className="bg-white text-stone-900">
                            {u.name} ({u.role})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Visualizar como Cliente">
                        <option value="usr_cliente" className="bg-white text-[#820b28] font-bold">
                          🛍️ Cliente (Cardápio Digital)
                        </option>
                      </optgroup>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  </>
  );
};
