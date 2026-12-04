import React, { useState } from 'react';
import { Coffee, Croissant, Sparkles, Cake, UtensilsCrossed, Check } from 'lucide-react';
import { Product } from '../../../../shared/types/index.ts';
import { formatCurrencyBRL } from '../../../../shared/logic/cafeRules.ts';
import { AromaFourPointStar } from './LandingDecor.tsx';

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
  const rings = Array.from({ length: 14 }, (_, idx) => idx);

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
        {/* Card Estilo Folha de Caderno Espiral */}
        <div className="relative bg-[#f6efdd] rounded-2xl shadow-[0_24px_60px_rgba(43,10,3,0.38)] border border-[#c68e5b]/35 pt-11 pb-8 px-4 sm:px-8 md:px-10">
          {/* Argolas Espirais do Topo */}
          <div
            className="absolute -top-3.5 left-4 right-4 flex items-center justify-between pointer-events-none px-2 sm:px-6"
            aria-hidden="true"
          >
            {rings.map((ring) => (
              <div key={ring} className="flex flex-col items-center">
                <div className="w-2.5 h-6 rounded-full bg-gradient-to-b from-[#eddcc0] via-[#c68e5b] to-[#924529] shadow-xs" />
                <div className="w-4 h-4 -mt-1.5 rounded-full bg-[#820b28] ring-2 ring-[#c68e5b]/30" />
              </div>
            ))}
          </div>

          {/* Cabeçalho Interno do Caderno */}
          <div className="text-center mb-7">
            <span className="font-montserrat inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold tracking-[0.2em] uppercase text-[#924529]">
              <AromaFourPointStar size={11} color="#7e8b60" />
              Programação &amp; Fornadas da Casa
              <AromaFourPointStar size={11} color="#7e8b60" />
            </span>
            <h2 className="font-amarego text-3xl sm:text-5xl text-[#631a09] mt-1.5 tracking-tight">
              Esta Semana na Aroma
            </h2>
          </div>

          {/* Grade Semanal de 7 Dias */}
          <div className="overflow-x-auto scrollbar-none pb-2">
            <div className="grid grid-cols-7 min-w-[700px] border-2 border-[#631a09]/80 rounded-xl overflow-hidden bg-[#fbf7ee]">
              {WEEK_SCHEDULE.map((slot, idx) => {
                const Icon = slot.icon;
                const isToday = idx === todayIndex;
                const isFirstBlock = idx === 0 && !weeklySpecial;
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
                    className={`relative flex flex-col items-center justify-between text-center p-3 sm:p-3.5 min-h-[172px] border-r last:border-r-0 border-[#631a09]/25 transition-colors cursor-pointer group ${
                      isFirstBlock
                        ? 'bg-[#631a09] text-[#f6efdd] hover:bg-[#471206]'
                        : 'hover:bg-[#f6efdd]/90 text-[#2b0a03]'
                    }`}
                  >
                    {/* Círculo Oval Desenhado à Mão no Dia Atual (Ref. 1 em Verde Oliva Aroma) */}
                    {isToday && (
                      <svg
                        viewBox="0 0 120 170"
                        fill="none"
                        className="pointer-events-none absolute inset-0 w-full h-full z-20 p-0.5"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M 18 14 C 58 2, 108 16, 113 84 C 117 148, 66 168, 20 156 C 4 148, 3 44, 24 22"
                          stroke={isFirstBlock ? '#c68e5b' : '#7e8b60'}
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}

                    {/* Topo do Dia */}
                    <div className="w-full flex items-center justify-between font-montserrat text-[10px] font-extrabold tracking-wider">
                      <span
                        className={
                          isFirstBlock ? 'text-[#eddcc0]' : 'text-[#820b28]'
                        }
                      >
                        {slot.shortDay}
                      </span>
                      <span
                        className={`text-[9px] font-bold ${
                          isFirstBlock ? 'text-[#c68e5b]' : 'text-[#7e8b60]'
                        }`}
                      >
                        {isToday ? 'HOJE' : slot.tag.split(' ')[0]}
                      </span>
                    </div>

                    {/* Ícone Central + Título */}
                    <div className="my-2 flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 transition-transform group-hover:scale-110 ${
                          isFirstBlock
                            ? 'bg-[#820b28] text-[#f6efdd]'
                            : slot.isSpecialSlot
                            ? 'bg-[#820b28] text-[#f6efdd]'
                            : 'bg-[#7e8b60]/15 text-[#7e8b60]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-montserrat text-xs font-bold leading-snug line-clamp-2">
                        {displayTitle}
                      </span>
                      {slot.isSpecialSlot && weeklySpecial && (
                        <span className="mt-1 font-montserrat text-[11px] font-extrabold text-[#820b28]">
                          {formatCurrencyBRL(weeklySpecial.price)}
                        </span>
                      )}
                    </div>

                    {/* Rodapé de Horário */}
                    <span
                      className={`font-montserrat text-[10px] font-semibold ${
                        isFirstBlock ? 'text-[#eddcc0]/80' : 'text-[#631a09]/70'
                      }`}
                    >
                      {slot.hours}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selo do Especial da Semana + CTA Central */}
          <div className="mt-6 flex flex-col items-center gap-3">
            {weeklySpecial && (
              <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#c68e5b]/20 border border-[#c68e5b]/50 text-[#631a09] font-montserrat text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#820b28]" />
                <span>
                  Destaque da Semana: <strong>{weeklySpecial.name}</strong> por{' '}
                  <strong className="text-[#820b28]">
                    {formatCurrencyBRL(weeklySpecial.price)}
                  </strong>
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenMenu(weeklySpecial?.category)}
              className="font-montserrat px-7 py-3 rounded-full bg-[#820b28] hover:bg-[#6b0820] active:scale-[0.98] text-[#f6efdd] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_6px_18px_rgba(130,11,40,0.3)] transition cursor-pointer"
            >
              Ver Cardápio de Hoje
            </button>
          </div>
        </div>

        {/* Barra de Inscrição Clube Aroma em Pílula Abaixo do Caderno (Ref. 1) */}
        <div className="mt-6 bg-[#fbf7ee] border border-[#c68e5b]/45 rounded-full px-4 sm:px-6 py-3 shadow-md">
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
              <span className="font-montserrat text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#631a09] text-center sm:text-left">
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
                  className="font-montserrat flex-1 sm:w-56 px-4 py-2 rounded-full bg-white border border-[#c68e5b]/50 text-xs font-medium text-[#2b0a03] placeholder:text-[#924529]/55 focus:outline-none focus:ring-2 focus:ring-[#820b28]/35"
                />
                <button
                  type="submit"
                  className="font-montserrat px-5 py-2 rounded-full bg-[#820b28] hover:bg-[#6b0820] text-[#f6efdd] text-xs font-extrabold uppercase tracking-wider transition cursor-pointer shrink-0"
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
