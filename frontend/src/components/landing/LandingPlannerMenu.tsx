import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import './planner-3d.css';
import { mountPlanner3d } from '../../utils/planner3dEngine.ts';

interface LandingPlannerMenuProps {
  onOpenMenu: (category?: string) => void;
}

export const LandingPlannerMenu: React.FC<LandingPlannerMenuProps> = ({
  onOpenMenu,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    return mountPlanner3d(el);
  }, []);

  return (
    <section
      id="cardapio-preview"
      className="bg-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#e8ecde]/70 text-[#820b28] text-[11px] font-extrabold uppercase tracking-[0.2em]">
            Cardápio Interativo Aroma
          </span>
          <h2 className="font-amarego text-4xl sm:text-5xl text-[#820b28] mt-3 leading-tight">
            Folheie Nosso Cardápio
          </h2>
          <p className="font-montserrat text-sm text-[#631a09]/80 mt-2">
            Clique nas páginas ou use os botões abaixo para explorar cafés, doces e salgados.
          </p>
        </div>

        <div
          ref={rootRef}
          id="flordemim-rascunho"
          className="aroma-planner-embedded caderninho-only"
        >
          <div className="planner-stage" aria-label="Caderninho Interativo Aroma">
            <p className="planner-hint" id="fdmHint">
              clique pra folhear o cardápio Aroma ✦
            </p>

            <div className="bookwrap">
              <div className="book closed" id="fdmBook">
                <div className="book-in" id="fdmBookIn" />
              </div>
              <div className="tabbar" id="fdmTabbar" />
            </div>

            <div className="nav">
              <button type="button" id="fdmPrev" disabled>
                ‹ voltar
              </button>
              <button type="button" id="fdmNext">
                virar ›
              </button>
              <button type="button" id="fdmClose" disabled>
                fechar cardápio
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onOpenMenu()}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-white text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] shadow-sm transition cursor-pointer"
          >
            <span>Fazer Pedido no Cardápio Digital</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
