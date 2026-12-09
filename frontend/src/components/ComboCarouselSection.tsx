import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Product } from '../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../shared/logic/cafeRules.ts';
import {
  COMBO_BANNERS_UPDATED_EVENT,
  getComboBannerUrl,
} from '../utils/comboBannerConfig.ts';
import { GourmetCutoutImage } from './GourmetCutoutImage.tsx';

interface ComboCarouselSectionProps {
  combos: Product[];
  onOpenComboDetail: (combo: Product) => void;
  onExploreCombos: () => void;
}

export const ComboCarouselSection: React.FC<ComboCarouselSectionProps> = ({
  combos,
  onOpenComboDetail,
  onExploreCombos,
}) => {
  const [bannerVersion, setBannerVersion] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const handleUpdate = () => setBannerVersion((v) => v + 1);
    window.addEventListener(COMBO_BANNERS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(COMBO_BANNERS_UPDATED_EVENT, handleUpdate);
  }, []);

  const slides = useMemo(() => {
    const mapped = combos.map((combo) => ({
      combo,
      bannerUrl: getComboBannerUrl(combo),
    }));
    // Exibe primeiro combos com banner horizontal (ex: Combo estrela)
    return [
      ...mapped.filter((item) => Boolean(item.bannerUrl)),
      ...mapped.filter((item) => !item.bannerUrl),
    ];
  }, [combos, bannerVersion]);

  if (slides.length === 0) return null;

  const safeIndex = Math.min(activeIndex, slides.length - 1);
  const canNavigate = slides.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canNavigate || touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(diff) < 45) return;
    if (diff > 0) handleNext();
    else handlePrev();
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Cabeçalho da Seção */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
        <div>
          <h2
            className="text-2xl font-normal text-[#35312F]"
            style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
          >
            Combos &amp; Brunch Especial
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Combinações completas com o melhor café, salgado e doce artesanal
          </p>
        </div>
        <button
          type="button"
          onClick={onExploreCombos}
          className="text-xs font-bold text-[#820b28] hover:underline cursor-pointer flex items-center space-x-1"
        >
          <span>Explorar Combos</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Palco Horizontal Grande do Carrossel (16:9) */}
      <div
        className="relative rounded-[32px] overflow-hidden border-[3px] border-[#820b28] shadow-lg bg-white"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map(({ combo, bannerUrl }) =>
            bannerUrl ? (
              <div
                key={combo.id}
                onClick={() => onOpenComboDetail(combo)}
                className="w-full shrink-0 relative aspect-[16/9] bg-white cursor-pointer select-none"
                title={`Pedir ${combo.name}`}
              >
                <img
                  src={bannerUrl}
                  alt={combo.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenComboDetail(combo);
                  }}
                  className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 bg-[#820b28] hover:bg-[#6b0820] active:scale-95 text-white border border-white/75 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shadow-lg transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Pedir Combo</span>
                </button>
              </div>
            ) : (
              <div
                key={combo.id}
                onClick={() => onOpenComboDetail(combo)}
                className="w-full shrink-0 aspect-[16/9] min-h-[250px] bg-white flex flex-col justify-between cursor-pointer select-none"
                title={`Pedir ${combo.name}`}
              >
                {/* Faixa Vinho Superior */}
                <div className="w-full h-3.5 sm:h-5 bg-[#820b28] shrink-0" />

                {/* Conteúdo Editorial do Combo Sem Banner */}
                <div className="flex-1 px-12 sm:px-16 py-4 flex items-center justify-between gap-4 sm:gap-8">
                  <div className="flex-1 min-w-0 space-y-2 sm:space-y-3 text-left">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#924529] bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
                      Combo Completo
                    </span>

                    <h3
                      className="text-2xl sm:text-4xl md:text-5xl font-normal text-black leading-tight line-clamp-2"
                      style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
                    >
                      {combo.name}
                    </h3>

                    {combo.description && (
                      <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 max-w-md">
                        {combo.description}
                      </p>
                    )}

                    <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                      <span className="text-xl sm:text-3xl font-black text-black">
                        {formatCurrencyBRL(combo.price)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenComboDetail(combo);
                        }}
                        className="bg-[#820b28] hover:bg-[#6b0820] active:scale-95 text-white rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shadow-md transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Pedir Combo</span>
                      </button>
                    </div>
                  </div>

                  <div className="w-24 h-24 sm:w-44 sm:h-44 md:w-56 md:h-56 shrink-0 flex items-center justify-center">
                    <GourmetCutoutImage
                      src={combo.cutoutImageUrl || combo.imageUrl}
                      alt={combo.name}
                      className="w-full h-full object-contain drop-shadow-[0_14px_24px_rgba(99,26,9,0.25)]"
                    />
                  </div>
                </div>

                {/* Faixa Vinho Inferior */}
                <div className="w-full h-3.5 sm:h-5 bg-[#820b28] shrink-0" />
              </div>
            )
          )}
        </div>

        {/* Setas de Navegação Esquerda / Direita */}
        {canNavigate && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Combo anterior"
              className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#820b28] text-[#820b28] hover:text-white border border-[#820b28]/25 shadow-lg flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Próximo combo"
              className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#820b28] text-[#820b28] hover:text-white border border-[#820b28]/25 shadow-lg flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Indicadores Clicáveis com Nomes dos Combos */}
      {canNavigate && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {slides.map(({ combo }, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={combo.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#820b28] text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isActive ? 'bg-white' : 'bg-[#820b28]/45'
                  }`}
                />
                <span>{combo.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
