import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Coffee, Sparkles } from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../../shared/logic/cafeRules.ts';
import { getAllCategories } from '../../utils/categoryConfig.ts';
import { GourmetCutoutImage } from '../GourmetCutoutImage.tsx';
import { AromaFourPointStar } from './LandingDecor.tsx';

interface LandingMenuPreviewProps {
  products: Product[];
  onOpenMenu: (category?: string) => void;
}

export const LandingMenuPreview: React.FC<LandingMenuPreviewProps> = ({
  products,
  onOpenMenu,
}) => {
  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'ativo'),
    [products]
  );

  const categories = useMemo(() => {
    const allCats = getAllCategories(activeProducts);
    // Prioriza categorias que já possuem itens ativos; se ainda carregando, mantém as padrão
    const withItems = allCats.filter((cat) =>
      activeProducts.some((p) => p.category === cat)
    );
    return withItems.length > 0 ? withItems : allCats;
  }, [activeProducts]);

  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const effectiveCategory = useMemo(() => {
    if (selectedCategory && categories.includes(selectedCategory)) {
      return selectedCategory;
    }
    return categories[0] || 'Cafés Especiais';
  }, [categories, selectedCategory]);

  const visibleProducts = useMemo(
    () =>
      activeProducts
        .filter((p) => p.category === effectiveCategory)
        .slice(0, 6),
    [activeProducts, effectiveCategory]
  );

  const countForCategory = (cat: string) =>
    activeProducts.filter((p) => p.category === cat).length;

  return (
    <section
      id="cardapio-preview"
      className="bg-[#f6efdd] py-16 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        {/* Cabeçalho da Vitrine */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-montserrat inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#924529]">
              <AromaFourPointStar size={11} color="#7e8b60" />
              Direto da Nossa Cozinha &amp; Bar
            </span>
            <h2 className="font-amarego text-4xl sm:text-5xl text-[#2b0a03] mt-1.5 leading-none">
              Nosso Cardápio
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenMenu(effectiveCategory)}
            className="font-montserrat inline-flex items-center gap-2 self-start sm:self-auto text-xs font-extrabold uppercase tracking-wider text-[#820b28] hover:text-[#631a09] transition cursor-pointer"
          >
            <span>Explorar categoria completa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Layout 2 Colunas no Desktop (Sidebar Filtro + Grade 3 Colunas) */}
        <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 lg:gap-8 items-start">
          {/* Abas Horizontais no Mobile */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
            {categories.map((cat) => {
              const isActive = cat === effectiveCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`font-montserrat shrink-0 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#820b28] text-[#f6efdd] shadow-sm'
                      : 'bg-[#fbf7ee] text-[#631a09] border border-[#c68e5b]/35 hover:bg-white'
                  }`}
                >
                  {cat} ({countForCategory(cat)})
                </button>
              );
            })}
          </div>

          {/* Sidebar Esquerda no Desktop (Referência 2 em Creme Aroma) */}
          <aside className="hidden lg:block bg-[#fbf7ee] border border-[#c68e5b]/35 rounded-3xl p-5 shadow-xs">
            <h3 className="font-montserrat text-xs font-extrabold uppercase tracking-[0.18em] text-[#924529] mb-4 px-1">
              Categorias
            </h3>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const isActive = cat === effectiveCategory;
                const count = countForCategory(cat);

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#820b28] text-[#f6efdd] shadow-sm'
                        : 'text-[#631a09] hover:bg-[#f6efdd]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-sm flex items-center justify-center shrink-0 border ${
                          isActive
                            ? 'bg-[#f6efdd] border-[#f6efdd] text-[#820b28]'
                            : 'border-[#c68e5b] bg-white'
                        }`}
                      >
                        {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="font-montserrat text-xs font-bold truncate">
                        {cat}
                      </span>
                    </span>
                    <span
                      className={`font-montserrat text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-[#f6efdd]'
                          : 'bg-[#f6efdd] text-[#924529]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Grade de Produtos à Direita (até 6 itens) */}
          <div>
            {visibleProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {visibleProducts.map((product) => {
                  const hasImage = Boolean(product.cutoutImageUrl || product.imageUrl);

                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => onOpenMenu(product.category)}
                      className="group text-left bg-[#fbf7ee] hover:bg-white border border-[#c68e5b]/30 hover:border-[#820b28]/40 rounded-3xl p-4 shadow-xs hover:shadow-[0_14px_30px_rgba(99,26,9,0.12)] transition-all duration-200 flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        {/* Área da Imagem */}
                        <div className="relative w-full h-48 rounded-2xl bg-[#f6efdd] border border-[#c68e5b]/20 overflow-hidden flex items-center justify-center p-3">
                          {product.isWeeklySpecial && (
                            <span className="font-montserrat absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#820b28] text-[#f6efdd] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                              <Sparkles className="w-3 h-3" />
                              Especial
                            </span>
                          )}

                          {product.cutoutImageUrl ? (
                            <GourmetCutoutImage
                              src={product.cutoutImageUrl}
                              alt={product.name}
                              className="w-36 h-36 object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : hasImage ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              loading="lazy"
                              className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-[#820b28]/50">
                              <img
                                src="/logo.png"
                                alt={product.name}
                                className="w-16 h-16 object-contain opacity-65"
                              />
                            </div>
                          )}
                        </div>

                        {/* Texto do Produto */}
                        <div className="mt-4 px-1">
                          <h3 className="font-montserrat text-sm font-extrabold uppercase tracking-wide text-[#2b0a03] group-hover:text-[#820b28] transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                          <p className="font-montserrat text-xs text-[#631a09]/75 mt-1.5 leading-relaxed line-clamp-2 min-h-[36px]">
                            {product.description || 'Preparo artesanal da casa com ingredientes selecionados.'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#c68e5b]/25 px-1 flex items-center justify-between">
                        <span className="font-montserrat text-base font-extrabold text-[#820b28]">
                          {formatCurrencyBRL(product.price)}
                        </span>
                        <span className="font-montserrat text-[11px] font-extrabold uppercase tracking-wider text-[#7e8b60] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Pedir <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Estado elegante enquanto produtos carregam ou categoria ainda vazia */
              <div className="bg-[#fbf7ee] border border-[#c68e5b]/35 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[280px]">
                <div className="w-14 h-14 rounded-full bg-[#820b28]/10 text-[#820b28] flex items-center justify-center mb-3">
                  <Coffee className="w-7 h-7" />
                </div>
                <p className="font-amarego text-2xl text-[#631a09]">
                  Preparando a vitrine de {effectiveCategory}
                </p>
                <p className="font-montserrat text-xs text-[#631a09]/75 mt-1.5 max-w-md">
                  Os sabores desta seleção aparecem automaticamente aqui assim que cadastrados no catálogo.
                </p>
              </div>
            )}

            {/* CTA Centralizado Abaixo da Grade */}
            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={() => onOpenMenu(effectiveCategory)}
                className="font-montserrat inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_22px_rgba(130,11,40,0.28)] transition cursor-pointer"
              >
                <span>Abrir Cardápio Completo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
