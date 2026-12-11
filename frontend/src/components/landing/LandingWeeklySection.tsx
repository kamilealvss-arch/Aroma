import React, { useState } from 'react';
import { Coffee, Croissant, Sparkles, Cake, UtensilsCrossed, Check } from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../../shared/logic/cafeRules.ts';

interface LandingWeeklySectionProps {
  weeklySpecial?: Product;
  onOpenMenu: (category?: string) => void;
}

interface DayHighlight {
  shortDay: string;
  tag: string;
  title: string;
  hours: string;
  category?: string;
  isSpecialSlot?: boolean;
  icon: React.FC<{ className?: string }>;
}

const WEEK_SCHEDULE: DayHighlight[] = [
  {
    shortDay: 'SEG',
    tag: 'TORRA NOVA',
    title: 'Espresso Duplo',
    hours: '08h – 19h',
    category: 'Cafés Especiais',
    icon: Coffee,
  },
  {
    shortDay: 'TER',
    tag: 'MANHÃ QUENTE',
    title: 'Folhados na Manteiga',
    hours: '08h – 19h',
    category: 'Salgados Artesanais',
    icon: Croissant,
  },
  {
    shortDay: 'QUA',
    tag: 'BARISTA',
    title: 'Métodos Filtrados',
    hours: '09h – 19h',
    category: 'Cafés Especiais',
    icon: Coffee,
  },
  {
    shortDay: 'QUI',
    tag: 'CONFEITARIA',
    title: 'Fatias & Tortas',
    hours: '09h – 20h',
    category: 'Doces & Bolos',
    icon: Cake,
  },
  {
    shortDay: 'SEX',
    tag: 'ESPECIAL',
    title: 'Destaque da Semana',
    hours: '08h – 21h',
    isSpecialSlot: true,
    icon: Sparkles,
  },
  {
    shortDay: 'SÁB',
    tag: 'FIM DE SEMANA',
    title: 'Brunch Completo',
    hours: '08h30 – 21h',
    category: 'Combos & Brunch',
    icon: UtensilsCrossed,
  },
  {
    shortDay: 'DOM',
    tag: 'AROMA EM CASA',
    title: 'Café em Família',
    hours: '09h – 18h',
    category: 'Combos & Brunch',
    icon: Coffee,
  },
];

export const LandingWeeklySection: React.FC<LandingWeeklySectionProps> = ({
  weeklySpecial,
  onOpenMenu,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Converte getDay() (0=Dom..6=Sáb) para índice da grade (0=Seg..6=Dom)
  const jsDay = new Date().getDay();
  const todayIndex = jsDay === 0 ? 6 : jsDay - 1;
  const punchHoles = Array.from({ length: 16 }, (_, idx) => idx);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section
      id="semana"
      className="relative bg-[#820b28] py-16 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        {/* Folha de Caderno Retangular Branca com Furos Espirais Perfurados */}
        <div className="relative bg-white rounded-none shadow-[0_24px_56px_rgba(43,10,3,0.34)]">
          {/* Tira Superior Perfurada do Caderno (fendas + furos circulares deixando ver o fundo vermelho) */}
          <div
            className="flex w-full h-[44px] sm:h-[48px] bg-white select-none pointer-events-none px-1 sm:px-2"
            aria-hidden="true"
          >
            {punchHoles.map((holeIdx) => (
              <div
                key={holeIdx}
                className={`flex-1 relative justify-center ${
                  holeIdx >= 12
                    ? 'hidden md:flex'
                    : holeIdx >= 9
                    ? 'hidden sm:flex'
                    : 'flex'
                }`}
              >
                <span className="absolute top-0 w-[7px] sm:w-[8px] h-[14px] sm:h-[16px] bg-[#820b28]" />
                <span className="absolute top-[10px] sm:top-[11px] w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] rounded-full bg-[#820b28]" />
              </div>
            ))}
          </div>

          <div className="pt-5 pb-9 sm:pb-11 px-5 sm:px-10 md:px-12">
            {/* Cabeçalho Editorial da Folha */}
            <div className="text-center mb-8">
              <span className="font-montserrat inline-block text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#820b28]/80">
                Programação &amp; Fornadas da Casa
              </span>
              <h2 className="font-editorial-serif font-semibold uppercase tracking-[0.06em] text-2xl sm:text-4xl text-[#820b28] mt-1">
                ESTA SEMANA NA AROMA
              </h2>
            </div>

            {/* Grade Semanal de 7 Dias (overflow-visible permite o círculo oval transbordar acima e abaixo) */}
            <div className="overflow-x-auto scrollbar-none py-5 -my-3">
              <div className="grid grid-cols-7 min-w-[700px] border-[1.5px] border-[#631a09] rounded-none bg-white overflow-visible">
                {WEEK_SCHEDULE.map((slot, idx) => {
                  const Icon = slot.icon;
                  const isToday = idx === todayIndex;
                  const isFirstBlock = idx === 0;
                  const displayTitle =
                    slot.isSpecialSlot && weeklySpecial ? weeklySpecial.name : slot.title;

                  return (
                    <button
                      key={slot.shortDay}
                      type="button"
                      onClick={() =>
                        onOpenMenu(
                          slot.isSpecialSlot && weeklySpecial
                            ? weeklySpecial.category
                            : slot.category
                        )
                      }
                      className={`relative flex flex-col items-center justify-between text-center p-3 sm:p-3.5 min-h-[168px] border-r last:border-r-0 border-[#631a09]/55 transition-colors cursor-pointer group ${
                        isFirstBlock
                          ? 'bg-[#6b0a20] text-white hover:bg-[#550719]'
                          : 'bg-white hover:bg-[#f6f8f0]/60 text-[#631a09]'
                      }`}
                    >
                      {/* Círculo Oval Desenhado à Mão no Dia Atual transbordando a borda da célula */}
                      {isToday && (
                        <svg
                          viewBox="0 0 130 190"
                          fill="none"
                          className="pointer-events-none absolute -inset-x-1.5 -inset-y-4 w-[calc(100%+12px)] h-[calc(100%+32px)] z-20"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M 24 16 C 65 2, 118 18, 122 95 C 126 168, 72 186, 22 174 C 4 164, 3 50, 26 24"
                            stroke={isFirstBlock ? '#e8ecde' : '#7e8b60'}
                            strokeWidth="2.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}

                      {/* Topo do Dia */}
                      <div className="w-full flex items-center justify-between font-montserrat text-[9px] font-bold uppercase tracking-wider">
                        <span className={isFirstBlock ? 'text-white/95' : 'text-[#820b28]'}>
                          {slot.shortDay}
                        </span>
                        <span className={isFirstBlock ? 'text-white/80' : 'text-[#631a09]/75'}>
                          ({isToday ? 'HOJE' : slot.tag.split(' ')[0]})
                        </span>
                      </div>

                      {/* Ícone Direto no Papel + Título Sublinhado */}
                      <div className="my-2 flex flex-col items-center">
                        <Icon
                          className={`w-6 h-6 mb-2 transition-transform group-hover:scale-110 ${
                            isFirstBlock
                              ? 'text-white'
                              : slot.isSpecialSlot
                              ? 'text-[#820b28]'
                              : 'text-[#7e8b60]'
                          }`}
                        />
                        <span
                          className={`font-editorial-serif text-xs sm:text-[13px] font-semibold leading-snug underline underline-offset-2 line-clamp-2 ${
                            isFirstBlock
                              ? 'text-white decoration-white/60'
                              : 'text-[#820b28] decoration-[#820b28]/55'
                          }`}
                        >
                          {displayTitle}
                        </span>
                        {slot.isSpecialSlot && weeklySpecial && (
                          <span className="mt-1 font-montserrat text-[11px] font-extrabold text-[#631a09]">
                            {formatCurrencyBRL(weeklySpecial.price)}
                          </span>
                        )}
                      </div>

                      {/* Rodapé de Horário */}
                      <span
                        className={`font-montserrat text-[10px] font-medium ${
                          isFirstBlock ? 'text-white/85' : 'text-[#631a09]/75'
                        }`}
                      >
                        {slot.hours}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Botão Retangular Limpo no Centro */}
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => onOpenMenu(weeklySpecial?.category)}
                className="font-montserrat px-6 py-2.5 rounded-sm bg-[#6b0a20] hover:bg-[#820b28] active:scale-[0.98] text-white text-[11px] font-extrabold uppercase tracking-[0.18em] transition cursor-pointer shadow-xs"
              >
                VER CARDÁPIO DE HOJE
              </button>
            </div>
          </div>
        </div>

        {/* Barra de Inscrição Clube Aroma Abaixo da Folha */}
        <div className="mt-7 bg-white rounded-xl px-5 sm:px-8 py-3.5 shadow-sm">
          {subscribed ? (
            <div className="flex items-center justify-center gap-2 text-[#626d4a] font-montserrat text-xs sm:text-sm font-bold py-1">
              <Check className="w-4 h-4 text-[#7e8b60]" />
              <span>Bem-vindo(a) ao Clube Aroma! Você receberá nossas fornadas semanais.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <span className="font-montserrat text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#820b28] text-center sm:text-left">
                Psiu! Receba as fornadas e novidades toda semana:
              </span>
              <div className="flex w-full sm:w-auto items-center gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="SEU MELHOR E-MAIL"
                  aria-label="Seu e-mail para receber novidades do Clube Aroma"
                  className="font-montserrat flex-1 sm:w-56 px-3.5 py-2 rounded-sm bg-white border border-[#631a09]/35 text-xs font-medium text-[#631a09] placeholder:text-[#631a09]/45 focus:outline-none focus:ring-2 focus:ring-[#820b28]/30"
                />
                <button
                  type="submit"
                  className="font-montserrat px-5 py-2 rounded-sm bg-[#6b0a20] hover:bg-[#820b28] text-white text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer shrink-0"
                >
                  Inscrever
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
