import React from 'react';
import { ArrowRight, Coffee, Sparkles } from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import { GourmetCutoutImage } from '../GourmetCutoutImage.tsx';
import {
  AromaFourPointStar,
  AromaScallopedBadge,
} from './LandingDecor.tsx';

interface LandingEditorialProps {
  products: Product[];
  onOpenMenu: (category?: string) => void;
}

interface OccasionCardItem {
  title: string;
  description: string;
  category: string;
  accentBg: string;
}

const OCCASIONS: OccasionCardItem[] = [
  {
    title: 'Café da Manhã',
    description: 'Espressos encorpados e coados aromáticos para começar bem.',
    category: 'Cafés Especiais',
    accentBg: 'bg-[#820b28]',
  },
  {
    title: 'Pausa & Foco',
    description: 'Bebidas geladas, sodas italianas e cold brews refrescantes.',
    category: 'Bebidas Geladas',
    accentBg: 'bg-[#7e8b60]',
  },
  {
    title: 'Tarde Doce',
    description: 'Fatias de bolo artesanal, tortas e brigadeiros feitos no dia.',
    category: 'Doces & Bolos',
    accentBg: 'bg-[#924529]',
  },
  {
    title: 'Brunch & Encontros',
    description: 'Combos completos para dividir na mesa ou presentear.',
    category: 'Combos & Brunch',
    accentBg: 'bg-[#c68e5b]',
  },
];

function findCategorySampleProduct(
  products: Product[],
  category: string
): Product | undefined {
  const active = products.filter((p) => p.status === 'ativo');
  return (
    active.find(
      (p) => p.category === category && (Boolean(p.cutoutImageUrl) || Boolean(p.imageUrl))
    ) || active.find((p) => p.category === category)
  );
}

/**
 * Faixa de 4 mini-cards horizontais de ocasiões (Referência 2 na paleta Aroma).
 */
export const LandingOccasionsStrip: React.FC<LandingEditorialProps> = ({
  products,
  onOpenMenu,
}) => {
  return (
    <section className="bg-[#f6efdd] pt-4 pb-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {OCCASIONS.map((item) => {
          const sample = findCategorySampleProduct(products, item.category);
          const thumbSrc = sample?.cutoutImageUrl || sample?.imageUrl;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onOpenMenu(item.category)}
              className="group flex items-center gap-3.5 text-left bg-[#fbf7ee] hover:bg-white border border-[#c68e5b]/35 rounded-2xl p-3 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              <div
                className={`w-20 h-20 rounded-xl shrink-0 overflow-hidden flex items-center justify-center relative ${
                  thumbSrc ? 'bg-[#f6efdd] border border-[#c68e5b]/25' : item.accentBg
                }`}
              >
                {sample?.cutoutImageUrl ? (
                  <GourmetCutoutImage
                    src={sample.cutoutImageUrl}
                    alt={sample.name}
                    className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                ) : thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <img
                    src="/logo.png"
                    alt={item.title}
                    className="w-10 h-10 object-contain brightness-0 invert opacity-90"
                  />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="font-montserrat text-xs font-extrabold uppercase tracking-wider text-[#820b28] group-hover:text-[#631a09] transition-colors">
                  {item.title}
                </h3>
                <p className="font-montserrat text-xs text-[#631a09]/85 mt-1 leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

/**
 * Blocos "Pensamos em cada detalhe" (4 cards inclinados sobrepostos Ref. 2)
 * e Seção Dividida 50/50 "Eventos & Coffee Break" (Ref. 1) 100% nas cores Aroma.
 */
export const LandingDetailsAndEvents: React.FC<LandingEditorialProps> = ({
  products,
  onOpenMenu,
}) => {
  const activeProducts = products.filter((p) => p.status === 'ativo');
  const cardShowcaseProduct =
    activeProducts.find((p) => p.category === 'Doces & Bolos' && (p.cutoutImageUrl || p.imageUrl)) ||
    activeProducts.find((p) => Boolean(p.cutoutImageUrl) || Boolean(p.imageUrl));

  const eventShowcasePrimary =
    activeProducts.find((p) => p.category === 'Combos & Brunch' && (p.cutoutImageUrl || p.imageUrl)) ||
    activeProducts.find((p) => Boolean(p.imageUrl) || Boolean(p.cutoutImageUrl));
  const eventShowcaseSecondary =
    activeProducts.find(
      (p) =>
        p.id !== eventShowcasePrimary?.id &&
        (p.category === 'Cafés Especiais' || p.category === 'Salgados Artesanais') &&
        (p.cutoutImageUrl || p.imageUrl)
    ) || activeProducts.find((p) => p.id !== eventShowcasePrimary?.id);

  return (
    <>
      {/* =========================================================
          BLOCO B: "PENSAMOS EM CADA DETALHE" (4 CARDS INCLINADOS)
         ========================================================= */}
      <section
        id="detalhes"
        className="relative bg-[#f6efdd] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-x-clip"
      >
        <div className="max-w-6xl mx-auto">
          {/* Título Centralizado com Selos Roseta Flutuantes */}
          <div className="relative max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            {/* Selos flutuantes desktop */}
            <div className="hidden md:block absolute -left-10 -bottom-8 -rotate-12 z-10">
              <AromaScallopedBadge
                tone="wine"
                title="100%"
                subtitle="Arábica"
                sizeClass="w-24 h-24"
              />
            </div>
            <div className="hidden md:block absolute -right-12 -top-4 rotate-12 z-10">
              <AromaScallopedBadge
                tone="caramel"
                title="Fornada"
                subtitle="Diária"
                sizeClass="w-24 h-24"
              />
            </div>
            <div className="hidden md:block absolute -right-2 -bottom-10 -rotate-6 z-10">
              <AromaScallopedBadge
                tone="olive"
                title="Feito"
                subtitle="na Hora"
                sizeClass="w-20 h-20"
              />
            </div>

            <span className="font-montserrat inline-block px-4 py-1.5 rounded-full bg-[#c68e5b]/25 border border-[#c68e5b]/45 text-[#631a09] text-[11px] font-extrabold uppercase tracking-[0.2em]">
              Por que escolher a Aroma
            </span>
            <h2 className="font-amarego text-4xl sm:text-6xl text-[#2b0a03] mt-4 leading-[1.02] tracking-tight">
              Pensamos em cada detalhe
            </h2>
            <p className="font-montserrat text-sm sm:text-base text-[#631a09]/85 mt-3 max-w-xl mx-auto">
              Da escolha dos grãos na origem à apresentação na sua mesa, cada preparo carrega o cuidado artesanal da casa.
            </p>
          </div>

          {/* 4 Cards Numerados Levemente Inclinados e Sobrepostos (100% Paleta Aroma) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 items-stretch pt-2">
            {/* Card 01 — Verde Oliva Aroma (#7e8b60) */}
            <article className="relative lg:-rotate-3 lg:-mr-2 lg:z-10 hover:rotate-0 hover:-translate-y-2 hover:z-30 transition-all duration-300 bg-[#7e8b60] text-[#f6efdd] rounded-[26px] p-6 sm:p-7 shadow-[0_18px_36px_rgba(99,26,9,0.16)] flex flex-col justify-between min-h-[290px]">
              <div>
                <span className="font-montserrat inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#f6efdd]/20 border border-[#f6efdd]/30 text-[11px] font-extrabold tracking-widest">
                  01
                </span>
                <h3 className="font-amarego text-2xl sm:text-3xl leading-tight mt-4">
                  Grãos 100% Arábica
                </h3>
                <p className="font-montserrat text-xs sm:text-sm text-[#f6efdd]/90 mt-3 leading-relaxed">
                  Seleção de microlotes com torra fresca e moagem na hora para preservar notas doces e corpo aveludado.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between pt-3 border-t border-[#f6efdd]/20">
                <span className="font-montserrat text-[10px] font-bold uppercase tracking-widest text-[#f6efdd]/80">
                  Qualidade na Origem
                </span>
                <AromaFourPointStar size={16} color="#f6efdd" />
              </div>
            </article>

            {/* Card 02 — Terracota Aroma (#924529) com recorte de produto real */}
            <article className="relative lg:rotate-2 lg:-mx-2 lg:z-20 hover:rotate-0 hover:-translate-y-2 hover:z-30 transition-all duration-300 bg-[#924529] text-[#f6efdd] rounded-[26px] p-6 sm:p-7 shadow-[0_20px_40px_rgba(99,26,9,0.2)] flex flex-col justify-between min-h-[290px] overflow-hidden">
              <div>
                <span className="font-montserrat inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#f6efdd]/20 border border-[#f6efdd]/30 text-[11px] font-extrabold tracking-widest">
                  02
                </span>
                <h3 className="font-amarego text-2xl sm:text-3xl leading-tight mt-4">
                  Apresentação Artesanal
                </h3>
                <p className="font-montserrat text-xs sm:text-sm text-[#eddcc0] mt-3 leading-relaxed">
                  Doces folhados, tortas e cafés preparados com estética de vitrine que convidam os olhos antes do primeiro gole.
                </p>
              </div>

              {cardShowcaseProduct && (cardShowcaseProduct.cutoutImageUrl || cardShowcaseProduct.imageUrl) ? (
                <div className="mt-4 flex items-end justify-end">
                  <div className="w-24 h-24 rounded-2xl bg-[#f6efdd]/15 border border-[#f6efdd]/25 p-1.5 flex items-center justify-center overflow-hidden">
                    {cardShowcaseProduct.cutoutImageUrl ? (
                      <GourmetCutoutImage
                        src={cardShowcaseProduct.cutoutImageUrl}
                        alt={cardShowcaseProduct.name}
                        className="w-full h-full object-contain drop-shadow-md"
                      />
                    ) : (
                      <img
                        src={cardShowcaseProduct.imageUrl}
                        alt={cardShowcaseProduct.name}
                        className="w-full h-full object-cover rounded-xl"
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-6 flex items-center justify-between pt-3 border-t border-[#f6efdd]/20">
                  <span className="font-montserrat text-[10px] font-bold uppercase tracking-widest text-[#eddcc0]">
                    Fornada Diária
                  </span>
                  <AromaFourPointStar size={16} color="#c68e5b" />
                </div>
              )}
            </article>

            {/* Card 03 — Vinho Aroma (#820b28) */}
            <article className="relative lg:-rotate-1.5 lg:-mx-2 lg:z-10 hover:rotate-0 hover:-translate-y-2 hover:z-30 transition-all duration-300 bg-[#820b28] text-[#f6efdd] rounded-[26px] p-6 sm:p-7 shadow-[0_18px_36px_rgba(130,11,40,0.24)] flex flex-col justify-between min-h-[290px]">
              <div>
                <span className="font-montserrat inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#f6efdd]/20 border border-[#f6efdd]/30 text-[11px] font-extrabold tracking-widest">
                  03
                </span>
                <h3 className="font-amarego text-2xl sm:text-3xl leading-tight mt-4">
                  Para Cada Ocasião
                </h3>
                <p className="font-montserrat text-xs sm:text-sm text-[#f6efdd]/90 mt-3 leading-relaxed">
                  Do espresso rápido no balcão às caixas e combos de brunch para celebrar reuniões e encontros especiais.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between pt-3 border-t border-[#f6efdd]/20">
                <span className="font-montserrat text-[10px] font-bold uppercase tracking-widest text-[#eddcc0]">
                  Combos &amp; Mesa
                </span>
                <AromaFourPointStar size={16} color="#c68e5b" />
              </div>
            </article>

            {/* Card 04 — Caramelo Aroma (#c68e5b) */}
            <article className="relative lg:rotate-2.5 lg:-ml-2 lg:z-20 hover:rotate-0 hover:-translate-y-2 hover:z-30 transition-all duration-300 bg-[#c68e5b] text-[#2b0a03] rounded-[26px] p-6 sm:p-7 shadow-[0_18px_36px_rgba(99,26,9,0.18)] flex flex-col justify-between min-h-[290px]">
              <div>
                <span className="font-montserrat inline-flex items-center justify-center px-2.5 py-0.5 rounded-md bg-[#2b0a03]/15 border border-[#2b0a03]/25 text-[11px] font-extrabold tracking-widest">
                  04
                </span>
                <h3 className="font-amarego text-2xl sm:text-3xl leading-tight mt-4">
                  Pedido Digital Ágil
                </h3>
                <p className="font-montserrat text-xs sm:text-sm text-[#2b0a03]/85 mt-3 leading-relaxed">
                  Escolha mesa, balcão, retirada ou delivery diretamente pelo cardápio digital e acompanhe o preparo na hora.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between pt-3 border-t border-[#2b0a03]/15">
                <span className="font-montserrat text-[10px] font-extrabold uppercase tracking-widest text-[#631a09]">
                  Barista ao Vivo
                </span>
                <AromaFourPointStar size={16} color="#820b28" />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================
          BLOCO C: SEÇÃO DIVIDIDA 50/50 — EVENTOS & COFFEE BREAK (REF. 1)
         ========================================================= */}
      <section
        id="eventos"
        className="border-y border-[#820b28]/15 bg-[#f6efdd] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Lado Esquerdo: Editorial Creme */}
          <div className="bg-[#f6efdd] px-6 sm:px-10 lg:px-16 py-16 sm:py-20 flex flex-col justify-center">
            <span className="font-montserrat text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#924529]">
              Eventos • Aniversários • Coffee Break
            </span>

            <h2 className="font-amarego text-4xl sm:text-5xl lg:text-[54px] text-[#820b28] mt-3 leading-[1.04]">
              Seu evento pediu um café memorável!
            </h2>

            <p className="font-montserrat text-sm sm:text-base text-[#631a09]/85 mt-5 max-w-lg leading-relaxed">
              Curadoria completa com garrafas térmicas de cafés especiais, bandejas de folhados artesanais, docinhos da casa e atendimento sob medida para o seu encontro.
            </p>

            {/* 3 Selos Florais Lado a Lado (Caramelo, Vinho, Verde Oliva) */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <AromaScallopedBadge
                tone="caramel"
                title="Cafés"
                subtitle="Especiais"
                sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                className="-rotate-3"
              />
              <AromaScallopedBadge
                tone="wine"
                title="Fornada"
                subtitle="Artesanal"
                sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                className="rotate-2"
              />
              <AromaScallopedBadge
                tone="olive"
                title="Sob"
                subtitle="Encomenda"
                sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                className="-rotate-2"
              />
            </div>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => onOpenMenu('Combos & Brunch')}
                className="font-montserrat inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_22px_rgba(130,11,40,0.28)] transition cursor-pointer"
              >
                <span>Ver Combos &amp; Encomendas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lado Direito: Fundo Listrado Vinho/Creme com Moldura Colada (Ref. 1) */}
          <div className="bg-aroma-pinstripes-wine px-6 sm:px-10 py-16 sm:py-20 flex items-center justify-center relative">
            <div className="relative w-full max-w-md">
              {/* Selo oval no topo esquerdo ("Feito para encantar!") */}
              <div className="absolute -top-6 left-4 sm:-left-6 z-30 -rotate-12 bg-[#c68e5b] text-[#2b0a03] border-2 border-[#631a09] rounded-full px-4 py-2 shadow-md">
                <span className="font-amarego text-base sm:text-lg block leading-none">
                  feito para
                </span>
                <span className="font-montserrat text-[10px] font-extrabold uppercase tracking-wider">
                  encantar!
                </span>
              </div>

              {/* Fitas adesivas (washi tape) Vinho nos cantos */}
              <div
                className="hidden sm:block absolute -top-3 right-10 w-20 h-6 bg-[#820b28]/90 rotate-12 z-30 shadow-xs"
                aria-hidden="true"
              />
              <div
                className="hidden sm:block absolute -bottom-3 left-8 w-20 h-6 bg-[#820b28]/90 -rotate-6 z-30 shadow-xs"
                aria-hidden="true"
              />

              {/* Moldura Polaroid/Editorial Levemente Inclinada */}
              <div className="relative bg-white p-4 sm:p-5 rounded-2xl border-2 border-[#631a09]/20 shadow-[0_24px_50px_rgba(99,26,9,0.22)] rotate-1">
                <div className="relative rounded-xl bg-gradient-to-br from-[#f6efdd] via-[#fbf7ee] to-[#eddcc0] p-6 min-h-[280px] flex flex-col items-center justify-center overflow-hidden border border-[#c68e5b]/30">
                  <div className="flex items-center justify-center gap-4 w-full">
                    {eventShowcasePrimary && (eventShowcasePrimary.cutoutImageUrl || eventShowcasePrimary.imageUrl) ? (
                      <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl bg-white/85 border border-[#c68e5b]/30 p-2 shadow-sm flex items-center justify-center overflow-hidden">
                        {eventShowcasePrimary.cutoutImageUrl ? (
                          <GourmetCutoutImage
                            src={eventShowcasePrimary.cutoutImageUrl}
                            alt={eventShowcasePrimary.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <img
                            src={eventShowcasePrimary.imageUrl}
                            alt={eventShowcasePrimary.name}
                            className="w-full h-full object-cover rounded-xl"
                            loading="lazy"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="w-40 h-40 rounded-full bg-[#820b28] flex items-center justify-center shadow-lg">
                        <Coffee className="w-16 h-16 text-[#f6efdd]" />
                      </div>
                    )}

                    {eventShowcaseSecondary &&
                      (eventShowcaseSecondary.cutoutImageUrl || eventShowcaseSecondary.imageUrl) && (
                        <div className="hidden sm:flex w-28 h-28 rounded-2xl bg-[#fbf7ee] border border-[#820b28]/20 p-2 shadow-sm items-center justify-center overflow-hidden -ml-6 mt-12 rotate-3">
                          {eventShowcaseSecondary.cutoutImageUrl ? (
                            <GourmetCutoutImage
                              src={eventShowcaseSecondary.cutoutImageUrl}
                              alt={eventShowcaseSecondary.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <img
                              src={eventShowcaseSecondary.imageUrl}
                              alt={eventShowcaseSecondary.name}
                              className="w-full h-full object-cover rounded-xl"
                              loading="lazy"
                            />
                          )}
                        </div>
                      )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-[#820b28] font-montserrat text-xs font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {eventShowcasePrimary?.name || 'Mesa de Brunch & Cafés Especiais'}
                    </span>
                  </div>
                </div>

                {/* Etiqueta de papel pendurada no canto inferior direito */}
                <div className="mt-3 flex items-center justify-end">
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#f6efdd] border border-[#631a09]/25 -rotate-2 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#820b28]" />
                    <span className="font-montserrat text-[10px] font-bold uppercase tracking-wider text-[#631a09]">
                      Curadoria Artesanal • Aroma
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
