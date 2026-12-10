import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Coffee,
  LayoutDashboard,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../../shared/logic/cafeRules.ts';
import { GourmetCutoutImage } from '../GourmetCutoutImage.tsx';
import {
  AromaAwningBar,
  AromaCurvedRibbon,
  AromaFourPointStar,
  AromaHandDrawnArrow,
  AromaScallopedBadge,
  AromaStarPatternStrip,
  AromaStorefrontSign,
} from './LandingDecor.tsx';
import { LandingWeeklySection } from './LandingWeeklySection.tsx';
import {
  LandingDetailsAndEvents,
  LandingOccasionsStrip,
} from './LandingEditorialSections.tsx';
import { LandingMenuPreview } from './LandingMenuPreview.tsx';

interface LandingPageViewProps {
  products: Product[];
  onOpenMenu: (category?: string) => void;
  onOpenAdmin: () => void;
}

const SERVICE_MODES = [
  { label: 'Na Mesa', sub: 'Atendimento acolhedor', icon: '/icons/mesa.png' },
  { label: 'No Balcão', sub: 'Espresso rápido & fresco', icon: '/icons/balcao.png' },
  { label: 'Para Levar', sub: 'Embalagem térmica especial', icon: '/icons/levar.png' },
  { label: 'Delivery', sub: 'Quentinho onde estiver', icon: '/icons/delivery.png' },
];

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  products,
  onOpenMenu,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'ativo'),
    [products]
  );

  const weeklySpecial = useMemo(
    () =>
      activeProducts.find((p) => p.isWeeklySpecial) ||
      activeProducts.find((p) => Boolean(p.cutoutImageUrl || p.imageUrl)),
    [activeProducts]
  );

  const heroFloatingProducts = useMemo(() => {
    const withVisuals = activeProducts.filter(
      (p) => Boolean(p.cutoutImageUrl || p.imageUrl) && p.id !== weeklySpecial?.id
    );
    return withVisuals.slice(0, 2);
  }, [activeProducts, weeklySpecial]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full min-h-screen overflow-x-clip bg-[#f6efdd] text-[#2b0a03] font-montserrat">
      {/* =========================================================
          1. TOLDO OFICIAL AROMA + NAVBAR EDITORIAL STICKY
         ========================================================= */}
      <AromaAwningBar />

      <header className="sticky top-0 z-40 bg-[#f6efdd]/95 backdrop-blur-md border-b border-[#820b28]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Links à Esquerda (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-6 text-xs font-extrabold uppercase tracking-[0.14em] text-[#631a09]"
            aria-label="Navegação da página inicial"
          >
            <button
              type="button"
              onClick={() => scrollToSection('semana')}
              className="hover:text-[#820b28] transition-colors cursor-pointer"
            >
              Semana
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('detalhes')}
              className="hover:text-[#820b28] transition-colors cursor-pointer"
            >
              Detalhes
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('eventos')}
              className="hover:text-[#820b28] transition-colors cursor-pointer"
            >
              Eventos
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cardapio-preview')}
              className="hover:text-[#820b28] transition-colors cursor-pointer"
            >
              Cardápio
            </button>
          </nav>

          {/* Logo Centralizada */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 group cursor-pointer"
            aria-label="Voltar ao topo do site Aroma"
          >
            <div
              className="w-9 h-9 bg-[#820b28] group-hover:scale-105 transition-transform shrink-0"
              style={{
                maskImage: "url('/logo.png')",
                WebkitMaskImage: "url('/logo.png')",
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
              }}
              aria-hidden="true"
            />
            <span className="font-amarego text-3xl sm:text-4xl text-[#820b28] leading-none">
              Aroma
            </span>
          </button>

          {/* Ações à Direita */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#631a09]/25 hover:border-[#820b28] text-[#631a09] hover:text-[#820b28] text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Painel Admin</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenMenu()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs font-extrabold uppercase tracking-wider shadow-[0_6px_16px_rgba(130,11,40,0.28)] transition cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Fazer Pedido</span>
            </button>
          </div>

          {/* Menu Mobile Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenMenu()}
              className="px-3.5 py-2 rounded-full bg-[#820b28] text-[#f6efdd] text-[11px] font-extrabold uppercase tracking-wider cursor-pointer"
            >
              Cardápio
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menu"
              className="p-2 rounded-full border border-[#820b28]/25 text-[#820b28] bg-[#fbf7ee] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Drawer Mobile Compacto */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#fbf7ee] border-t border-[#820b28]/15 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider text-[#631a09]">
              <button
                type="button"
                onClick={() => scrollToSection('semana')}
                className="py-2 px-3 rounded-xl bg-[#f6efdd] text-left"
              >
                Esta Semana
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('detalhes')}
                className="py-2 px-3 rounded-xl bg-[#f6efdd] text-left"
              >
                Nossos Detalhes
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('eventos')}
                className="py-2 px-3 rounded-xl bg-[#f6efdd] text-left"
              >
                Eventos
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('cardapio-preview')}
                className="py-2 px-3 rounded-xl bg-[#f6efdd] text-left"
              >
                Ver Vitrine
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full py-2.5 rounded-full border border-[#820b28] text-[#820b28] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Acessar Painel Admin</span>
            </button>
          </div>
        )}
      </header>

      {/* =========================================================
          2. HERO EDITORIAL QUADRICULADO CREME AROMA (REF. 1 + 2)
         ========================================================= */}
      <section className="bg-aroma-grid relative pt-10 sm:pt-14 pb-10 px-4 sm:px-6 lg:px-8 border-b border-[#c68e5b]/30">
        {/* Estrelinhas oficiais flutuantes */}
        <AromaFourPointStar
          size={26}
          color="#c68e5b"
          className="hidden sm:block absolute top-10 right-12 opacity-85"
        />
        <AromaFourPointStar
          size={18}
          color="#7e8b60"
          className="hidden sm:block absolute bottom-28 left-8 opacity-85"
        />

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Coluna Esquerda: Headline Editorial + CTAs + Seta */}
            <div className="lg:col-span-6 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fbf7ee] border border-[#c68e5b]/50 text-[#924529] text-[11px] font-extrabold uppercase tracking-[0.2em] shadow-2xs">
                <AromaFourPointStar size={11} color="#820b28" />
                Cafeteria Artesanal • Torra Especial
              </span>

              <h1 className="font-amarego text-5xl sm:text-6xl xl:text-[68px] text-[#820b28] mt-5 leading-[0.98] tracking-tight">
                O café artesanal que abraça o seu dia
              </h1>

              <p className="font-montserrat text-sm sm:text-base text-[#631a09] mt-5 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Grãos 100% arábica moídos na hora, folhados laminados na manteiga e doces de vitrine preparados todos os dias para acompanhar sua pausa perfeita.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3.5 relative">
                <button
                  type="button"
                  onClick={() => onOpenMenu()}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_10px_24px_rgba(130,11,40,0.3)] transition cursor-pointer"
                >
                  <span>Explorar Cardápio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenMenu(weeklySpecial?.category)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#7e8b60] hover:bg-[#626d4a] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_18px_rgba(126,139,96,0.3)] transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Especial da Semana</span>
                </button>

                {/* Seta desenhada à mão apontando para a composição à direita (Ref. 1) */}
                <AromaHandDrawnArrow className="hidden xl:block -mb-8 ml-2" />
              </div>
            </div>

            {/* Coluna Direita: Placa Oficial Aroma + Recortes Reais do Catálogo */}
            <div className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-8">
              <div className="relative inline-flex items-center justify-center">
                {/* Halo suave Caramelo atrás da placa */}
                <div
                  className="absolute -inset-6 rounded-full bg-[#c68e5b]/15 blur-xl pointer-events-none"
                  aria-hidden="true"
                />

                {/* Placa circular de fachada oficial do Manual da Marca */}
                <AromaStorefrontSign className="z-10" />

                {/* Card Flutuante 1 (Superior Direito — Especial da Semana ou Destaque) */}
                <button
                  type="button"
                  onClick={() => onOpenMenu(weeklySpecial?.category)}
                  className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-12 md:-right-16 z-20 bg-[#fbf7ee] hover:bg-white border-2 border-[#820b28]/20 rounded-2xl p-2.5 pr-3.5 shadow-[0_14px_28px_rgba(99,26,9,0.18)] rotate-3 hover:rotate-0 transition-transform cursor-pointer max-w-[215px]"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#f6efdd] flex items-center justify-center overflow-hidden shrink-0">
                    {weeklySpecial?.cutoutImageUrl ? (
                      <GourmetCutoutImage
                        src={weeklySpecial.cutoutImageUrl}
                        alt={weeklySpecial.name}
                        className="w-11 h-11 object-contain"
                      />
                    ) : weeklySpecial?.imageUrl ? (
                      <img
                        src={weeklySpecial.imageUrl}
                        alt={weeklySpecial.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Coffee className="w-6 h-6 text-[#820b28]" />
                    )}
                  </div>
                  <div className="text-left min-w-0">
                    <span className="block text-[9px] font-extrabold uppercase tracking-wider text-[#7e8b60]">
                      Destaque Hoje
                    </span>
                    <span className="block text-xs font-extrabold text-[#2b0a03] truncate">
                      {weeklySpecial?.name || 'Cappuccino Artesanal'}
                    </span>
                    {weeklySpecial && (
                      <span className="block text-[11px] font-extrabold text-[#820b28]">
                        {formatCurrencyBRL(weeklySpecial.price)}
                      </span>
                    )}
                  </div>
                </button>

                {/* Card Flutuante 2 (Inferior Esquerdo — Produto Real Recortado) */}
                {heroFloatingProducts[0] && (
                  <button
                    type="button"
                    onClick={() => onOpenMenu(heroFloatingProducts[0].category)}
                    className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-10 md:-left-16 z-20 bg-white border-2 border-[#7e8b60]/30 rounded-2xl p-2.5 pr-3.5 shadow-[0_14px_28px_rgba(99,26,9,0.16)] -rotate-3 hover:rotate-0 transition-transform cursor-pointer max-w-[205px]"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#f6efdd] flex items-center justify-center overflow-hidden shrink-0">
                      {heroFloatingProducts[0].cutoutImageUrl ? (
                        <GourmetCutoutImage
                          src={heroFloatingProducts[0].cutoutImageUrl}
                          alt={heroFloatingProducts[0].name}
                          className="w-11 h-11 object-contain"
                        />
                      ) : (
                        <img
                          src={heroFloatingProducts[0].imageUrl}
                          alt={heroFloatingProducts[0].name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="text-left min-w-0">
                      <span className="block text-[9px] font-extrabold uppercase tracking-wider text-[#924529]">
                        Fornada do Dia
                      </span>
                      <span className="block text-xs font-extrabold text-[#2b0a03] truncate">
                        {heroFloatingProducts[0].name}
                      </span>
                      <span className="block text-[11px] font-extrabold text-[#820b28]">
                        {formatCurrencyBRL(heroFloatingProducts[0].price)}
                      </span>
                    </div>
                  </button>
                )}

                {/* Nota Manuscrita Lateral (Ref. 1) */}
                <span className="hidden md:block absolute -bottom-7 right-0 font-amarego text-lg text-[#924529] -rotate-6 select-none">
                  torrado &amp; assado todo dia!
                </span>
              </div>
            </div>
          </div>

          {/* Faixa Compacta dos 4 Modos de Atendimento (Ícones Oficiais public/icons/) */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SERVICE_MODES.map((mode) => (
              <button
                key={mode.label}
                type="button"
                onClick={() => onOpenMenu()}
                className="flex items-center gap-3 bg-[#fbf7ee]/90 hover:bg-white border border-[#c68e5b]/35 rounded-2xl px-4 py-3 text-left transition cursor-pointer shadow-2xs"
              >
                <img
                  src={mode.icon}
                  alt={mode.label}
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#820b28]">
                    {mode.label}
                  </div>
                  <div className="text-[11px] text-[#631a09]/80 truncate">
                    {mode.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          3. FITA CURVA SINUOSA SUPERIOR + OCASIÕES (REF. 2 AROMA)
         ========================================================= */}
      <div className="bg-[#f6efdd] pt-4">
        <AromaCurvedRibbon variant="top" />
      </div>
      <LandingOccasionsStrip products={products} onOpenMenu={onOpenMenu} />

      {/* =========================================================
          4. CADERNO ESPIRAL SEMANAL NO FUNDO VINHO (REF. 1 AROMA)
         ========================================================= */}
      <LandingWeeklySection weeklySpecial={weeklySpecial} onOpenMenu={onOpenMenu} />

      {/* =========================================================
          5. "PENSAMOS EM CADA DETALHE" + SPLIT 50/50 EVENTOS
         ========================================================= */}
      <LandingDetailsAndEvents products={products} onOpenMenu={onOpenMenu} />

      {/* =========================================================
          6. FITA CURVA INFERIOR + VITRINE INTERATIVA DE CARDÁPIO
         ========================================================= */}
      <div className="bg-[#f6efdd] pt-8">
        <AromaCurvedRibbon variant="bottom" />
      </div>
      <LandingMenuPreview products={products} onOpenMenu={onOpenMenu} />

      {/* =========================================================
          7. FAIXA TICKET + CLUBE AROMA NO VERDE OLIVA (REF. 1 AROMA)
         ========================================================= */}
      <div className="bg-aroma-checker-strip w-full" aria-hidden="true" />

      <section className="relative bg-[#7e8b60] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AromaFourPointStar
          size={30}
          color="#f6efdd"
          className="hidden sm:block absolute top-10 left-10 opacity-40"
        />
        <AromaFourPointStar
          size={24}
          color="#eddcc0"
          className="hidden sm:block absolute bottom-12 right-12 opacity-50"
        />

        <div className="max-w-4xl mx-auto relative">
          {/* Selo Roseta no Canto Superior Direito (Ref. 1) */}
          <div className="hidden sm:block absolute -top-6 -right-6 z-20 rotate-12">
            <AromaScallopedBadge
              tone="wine"
              title="Clube"
              subtitle="Vantagens"
              sizeClass="w-24 h-24 sm:w-28 sm:h-28"
            />
          </div>

          {/* Card Central Creme com Borda Ornamental */}
          <div className="relative bg-[#f6efdd] rounded-[36px] border-4 border-[#fbf7ee] ring-8 ring-[#f6efdd]/25 shadow-[0_28px_64px_rgba(43,10,3,0.28)] px-6 sm:px-12 py-12 sm:py-16 text-center">
            <div
              className="w-14 h-14 bg-[#820b28] mx-auto mb-3"
              style={{
                maskImage: "url('/logo.png')",
                WebkitMaskImage: "url('/logo.png')",
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
              }}
              aria-hidden="true"
            />

            <span className="inline-block px-4 py-1 rounded-full bg-[#c68e5b]/25 border border-[#c68e5b]/45 text-[#820b28] text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Fidelidade &amp; Benefícios Aroma
            </span>

            <h2 className="font-amarego text-4xl sm:text-5xl text-[#2b0a03] mt-4 leading-tight">
              Faça parte do Clube Aroma
            </h2>

            <p className="font-montserrat text-sm sm:text-base text-[#631a09]/85 mt-4 max-w-xl mx-auto leading-relaxed">
              Acumule selos a cada café pedido no cardápio digital, receba convites para degustações de novas torras e garanta prioridade em combos sazonais.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onOpenMenu()}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_22px_rgba(130,11,40,0.28)] transition cursor-pointer"
              >
                <span>Pedir no Cardápio Digital</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border-2 border-[#631a09]/30 hover:border-[#820b28] text-[#631a09] hover:text-[#820b28] text-xs sm:text-sm font-bold uppercase tracking-wider transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Acessar Painel de Gestão</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          8. PADRONAGEM OFICIAL DE ESTRELAS + RODAPÉ EXPRESSO
         ========================================================= */}
      <AromaStarPatternStrip />

      <footer className="bg-[#2b0a03] text-[#f6efdd] border-t-4 border-[#820b28] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Marca */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Aroma"
                className="w-10 h-10 object-contain brightness-0 invert"
              />
              <span className="font-amarego text-3xl text-[#f6efdd]">Aroma</span>
            </div>
            <p className="font-montserrat text-xs text-[#eddcc0]/80 mt-3 max-w-xs leading-relaxed">
              Cafeteria artesanal, padaria de fermentação natural e cardápio digital integrado ao preparo ao vivo na cozinha.
            </p>
          </div>

          {/* Horários & Local */}
          <div className="space-y-2.5 text-xs text-[#eddcc0]">
            <h3 className="font-extrabold uppercase tracking-[0.18em] text-[#c68e5b]">
              Funcionamento
            </h3>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#c68e5b] shrink-0" />
              <span>Seg a Sáb: 08h às 21h • Dom: 09h às 18h</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#c68e5b] shrink-0" />
              <span>Retirada no Balcão, Mesa &amp; Delivery Local</span>
            </p>
          </div>

          {/* Atalhos */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#c68e5b]">
              Acesso Rápido
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenMenu()}
                className="px-4 py-2 rounded-full bg-[#820b28] hover:bg-[#a31438] text-[#f6efdd] text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Cardápio Digital
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 rounded-full bg-[#f6efdd]/10 hover:bg-[#f6efdd]/20 border border-[#eddcc0]/25 text-[#f6efdd] text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Painel Administrativo
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-[#f6efdd]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#eddcc0]/65">
          <span>© {new Date().getFullYear()} Aroma Cafeteria Artesanal</span>
          <span>Feito com grãos selecionados e identidade Aroma</span>
        </div>
      </footer>
    </div>
  );
};
