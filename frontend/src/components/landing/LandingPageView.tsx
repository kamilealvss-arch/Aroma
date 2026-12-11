import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  LayoutDashboard,
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import {
  AromaCurvedRibbon,
  AromaFourPointStar,
  AromaScallopedBadge,
  AromaStarPatternStrip,
} from './LandingDecor.tsx';
import { LandingWeeklySection } from './LandingWeeklySection.tsx';
import { LandingDetailsAndEvents } from './LandingEditorialSections.tsx';
import { LandingPlannerMenu } from './LandingPlannerMenu.tsx';
import { LandingReviewsMural } from './LandingReviewsMural.tsx';

interface LandingPageViewProps {
  products: Product[];
  onOpenMenu: (category?: string) => void;
  onOpenAdmin: () => void;
}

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

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full min-h-screen overflow-x-clip bg-white text-[#631a09] font-montserrat">
      {/* =========================================================
          1. BARRA SUPERIOR SÓLIDA VERMELHA COM BOTÕES PÍLULA CENTRALIZADOS
         ========================================================= */}
      <header className="sticky top-0 z-40 bg-[#820b28] border-b border-[#631a09]/25 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-center relative">
          {/* Desktop: Pílulas centralizadas */}
          <nav
            className="hidden md:flex items-center justify-center gap-3"
            aria-label="Navegação da página inicial"
          >
            <button
              type="button"
              onClick={() => scrollToSection('semana')}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Semana
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('detalhes')}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Detalhes
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('eventos')}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Eventos
            </button>
            <button
              type="button"
              onClick={() => onOpenMenu()}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Cardápio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('avaliacoes')}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Avaliações
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[11px] font-bold uppercase tracking-[0.14em] px-5 py-1.5 transition cursor-pointer"
            >
              Painel Admin
            </button>
          </nav>

          {/* Mobile: Pílulas compactas centralizadas + toggle */}
          <div className="flex md:hidden items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenMenu()}
                className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-3.5 py-1.5 transition cursor-pointer"
              >
                Cardápio
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="rounded-full border border-white/80 bg-white/15 hover:bg-white hover:text-[#820b28] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-3.5 py-1.5 transition cursor-pointer"
              >
                Admin
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menu"
              className="p-2 rounded-full border border-white/60 text-white bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Drawer Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-[#7e8b60]/25 px-4 py-4 space-y-3 shadow-md">
            <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase tracking-wider text-[#631a09]">
              <button
                type="button"
                onClick={() => scrollToSection('semana')}
                className="py-2 px-3 rounded-xl bg-[#e8ecde]/70 hover:bg-[#e8ecde] text-left cursor-pointer"
              >
                Esta Semana
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('detalhes')}
                className="py-2 px-3 rounded-xl bg-[#e8ecde]/70 hover:bg-[#e8ecde] text-left cursor-pointer"
              >
                Nossos Detalhes
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('eventos')}
                className="py-2 px-3 rounded-xl bg-[#e8ecde]/70 hover:bg-[#e8ecde] text-left cursor-pointer"
              >
                Eventos
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('cardapio-preview')}
                className="py-2 px-3 rounded-xl bg-[#e8ecde]/70 hover:bg-[#e8ecde] text-left cursor-pointer"
              >
                Ver Cardápio
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('avaliacoes')}
                className="py-2 px-3 rounded-xl bg-[#e8ecde]/70 hover:bg-[#e8ecde] text-left cursor-pointer col-span-2"
              >
                Mural de Avaliações
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full py-2.5 rounded-full border border-[#820b28] text-[#820b28] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Acessar Painel Admin</span>
            </button>
          </div>
        )}
      </header>

      {/* =========================================================
          2. HERO LISTRADO (VERDE SÁLVIA & BRANCO) + TEXTURA DE PAPEL + PONTAS REDONDAS
         ========================================================= */}
      <div className="relative bg-white overflow-hidden">
        {/* Leve textura tátil de papel sobre todo o hero listrado e pontas arredondadas */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full z-20 opacity-[0.16] mix-blend-multiply"
          aria-hidden="true"
        >
          <filter id="aroma-hero-paper-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#aroma-hero-paper-grain)" />
        </svg>

        <section className="bg-aroma-hero-stripes relative pt-12 sm:pt-16 pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8">
          {/* Estrela geométrica vermelha no canto superior direito */}
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none select-none absolute top-6 right-5 sm:top-10 sm:right-14 lg:right-24 w-20 h-20 sm:w-28 sm:h-28"
            aria-hidden="true"
          >
            <polygon
              points="60,4 70,36 99,18 82,47 116,52 84,65 103,95 72,78 66,114 55,80 26,99 42,68 7,62 40,49 20,19 51,37"
              fill="#820b28"
            />
          </svg>

          <div className="max-w-4xl mx-auto text-center relative z-30 flex flex-col items-center">
            <span className="font-script text-3xl sm:text-4xl md:text-[44px] text-[#631a09] inline-block -rotate-6 -mb-3 sm:-mb-5 -ml-28 sm:-ml-44 select-none">
              Cafeteria
            </span>

            <h1 className="font-amarego text-7xl sm:text-8xl md:text-[116px] text-[#820b28] leading-[0.9] tracking-wide">
              Aroma
            </h1>

            <p className="font-editorial-serif italic text-lg sm:text-2xl md:text-[26px] text-[#631a09] mt-4">
              Café Artesanal &amp; Fornada Diária
            </p>

            <button
              type="button"
              onClick={() => onOpenMenu()}
              className="mt-8 inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#7e8b60] hover:bg-[#626d4a] active:scale-[0.98] text-white border-2 border-[#631a09] text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.16em] shadow-xs transition cursor-pointer"
            >
              Explorar Cardápio
            </button>
          </div>
        </section>

        {/* Pontas inferiores perfeitamente redondas (em U) alinhadas com cada listra verde */}
        <div
          className="relative w-full h-[22px] -mt-[1px] leading-none pointer-events-none select-none bg-white"
          aria-hidden="true"
        >
          <svg className="w-full h-[22px] block" preserveAspectRatio="none">
            <defs>
              <pattern
                id="hero-green-stripe-caps"
                width="88"
                height="22"
                patternUnits="userSpaceOnUse"
              >
                <path d="M 0,0 L 44,0 A 22,22 0 0,1 0,0 Z" fill="#e8ecde" />
              </pattern>
            </defs>
            <rect width="100%" height="22" fill="url(#hero-green-stripe-caps)" />
          </svg>
        </div>
      </div>

      {/* =========================================================
          3. BLOCO EDITORIAL DE BOAS-VINDAS NO FUNDO BRANCO
         ========================================================= */}
      <section className="bg-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative inline-block pt-6">
            {/* Nuvem desenhada à mão em verde sálvia com assinatura cursiva marrom */}
            <div
              className="hidden sm:flex items-center justify-center absolute -top-9 -left-24 -rotate-6 pointer-events-none select-none z-0"
              aria-hidden="true"
            >
              <svg viewBox="0 0 180 95" className="w-36 h-20">
                <path
                  d="M 42,74 C 22,74 12,60 16,45 C 12,30 28,17 45,22 C 55,9 82,8 95,21 C 110,12 135,16 142,32 C 160,33 170,48 162,62 C 156,74 140,78 124,74 C 111,83 89,83 76,75 C 64,81 51,80 42,74 Z"
                  fill="#f6f8f0"
                  stroke="#7e8b60"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-script text-lg text-[#631a09] absolute">
                Aroma Café
              </span>
            </div>

            <h2 className="relative z-10 font-editorial-serif font-bold uppercase tracking-[0.06em] text-2xl sm:text-4xl text-[#820b28]">
              CAFETERIA ARTESANAL
            </h2>
          </div>

          <p className="font-editorial-serif italic text-xl sm:text-2xl text-[#631a09] mt-2">
            o café artesanal que abraça o seu dia
          </p>

          <p className="max-w-xl mx-auto mt-5 text-xs sm:text-sm text-[#631a09]/80 leading-relaxed">
            Grãos 100% arábica moídos na hora, folhados laminados na manteiga e doces de vitrine preparados todos os dias para acompanhar sua pausa perfeita. Peça na mesa, no balcão, para levar ou no delivery com preparo ao vivo pela nossa equipe.
          </p>

          <button
            type="button"
            onClick={() => onOpenMenu()}
            className="mt-8 inline-flex items-center justify-center px-9 py-3 rounded-full bg-[#631a09] hover:bg-[#820b28] active:scale-[0.98] text-white text-xs font-extrabold uppercase tracking-[0.18em] shadow-sm transition cursor-pointer"
          >
            Fazer Pedido
          </button>
        </div>
      </section>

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
      <div className="bg-white pt-8">
        <AromaCurvedRibbon variant="bottom" />
      </div>
      <LandingPlannerMenu onOpenMenu={onOpenMenu} />

      {/* =========================================================
          7. MURAL INTERATIVO DE AVALIAÇÕES NA GRADE ARAMADA
         ========================================================= */}
      <LandingReviewsMural />

      {/* =========================================================
          7. FAIXA TICKET + CLUBE AROMA NO VERDE OLIVA (REF. 1 AROMA)
         ========================================================= */}
      <div className="bg-aroma-checker-strip w-full" aria-hidden="true" />

      <section className="relative bg-[#7e8b60] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <AromaFourPointStar
          size={30}
          color="#ffffff"
          className="hidden sm:block absolute top-10 left-10 opacity-40"
        />
        <AromaFourPointStar
          size={24}
          color="#ffffff"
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

          {/* Card Central Branco com Borda Ornamental */}
          <div className="relative bg-white rounded-[36px] border-4 border-white ring-8 ring-white/25 shadow-[0_28px_64px_rgba(43,10,3,0.28)] px-6 sm:px-12 py-12 sm:py-16 text-center">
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

            <span className="inline-block px-4 py-1 rounded-full bg-[#c68e5b]/20 border border-[#c68e5b]/45 text-[#820b28] text-[11px] font-extrabold uppercase tracking-[0.2em]">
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
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_22px_rgba(130,11,40,0.28)] transition cursor-pointer"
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

      <footer className="bg-[#2b0a03] text-white border-t-4 border-[#820b28] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Marca */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Aroma"
                className="w-10 h-10 object-contain brightness-0 invert"
              />
              <span className="font-amarego text-3xl text-white">Aroma</span>
            </div>
            <p className="font-montserrat text-xs text-white/80 mt-3 max-w-xs leading-relaxed">
              Cafeteria artesanal, padaria de fermentação natural e cardápio digital integrado ao preparo ao vivo na cozinha.
            </p>
          </div>

          {/* Horários & Local */}
          <div className="space-y-2.5 text-xs text-white/90">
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
                className="px-4 py-2 rounded-full bg-[#820b28] hover:bg-[#a31438] text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Cardápio Digital
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Painel Administrativo
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/65">
          <span>© {new Date().getFullYear()} Aroma Cafeteria Artesanal</span>
          <span>Feito com grãos selecionados e identidade Aroma</span>
        </div>
      </footer>
    </div>
  );
};
