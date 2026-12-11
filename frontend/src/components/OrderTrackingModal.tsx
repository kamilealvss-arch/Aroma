import React, { useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  MapPin,
  Receipt,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import { Order } from '../../../shared/types/index.ts';
import {
  formatCurrencyBRL,
  getOrderTrackingState,
} from '../../../shared/logic/cafeRules.ts';

interface OrderTrackingModalProps {
  isOpen: boolean;
  order: Order | null;
  activeOrders: Order[];
  onSelectOrder: (orderId: string) => void;
  onClose: () => void;
  onOpenReceipt: (order: Order) => void;
  onRefresh: () => Promise<void> | void;
}

const formatStepTime = (iso?: string): string | null => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  order,
  onClose,
  onOpenReceipt,
}) => {
  // Bloqueia rolagem da página enquanto a tela de acompanhamento estiver aberta e permite fechar com Escape
  useEffect(() => {
    if (!isOpen || !order) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, order?.id, onClose]);

  if (!isOpen || !order) return null;

  const trackingState = getOrderTrackingState(order);
  const totalItemsCount = order.items.reduce((acc, item) => acc + item.quantity, 0);

  const steps = [
    {
      key: 'recebido',
      label: 'Recebido',
      subtitle: formatStepTime(order.createdAt) || 'Confirmado',
      icon: Clock,
    },
    {
      key: 'preparando',
      label: 'Em Preparo',
      subtitle: formatStepTime(order.startedPreparingAt) || 'Aguardando barista',
      icon: Flame,
    },
    {
      key: 'pronto',
      label: 'Pronto',
      subtitle: formatStepTime(order.readyAt) || 'Em breve',
      icon: Sparkles,
    },
    {
      key: 'entregue',
      label: 'Entregue',
      subtitle: formatStepTime(order.deliveredAt) || 'Aguardando entrega',
      icon: CheckCircle2,
    },
  ];

  const currentStepCircleBg =
    order.status === 'pronto'
      ? 'bg-[#7e8b60] text-white ring-4 ring-[#7e8b60]/15'
      : order.status === 'preparando'
      ? 'bg-[#924529] text-white ring-4 ring-[#924529]/15'
      : 'bg-[#820b28] text-white ring-4 ring-[#820b28]/15';

  const currentStepCardStyle =
    order.status === 'pronto'
      ? 'bg-white border-[#7e8b60]/45 shadow-xs ring-2 ring-[#7e8b60]/10'
      : order.status === 'preparando'
      ? 'bg-white border-[#924529]/40 shadow-xs ring-2 ring-[#924529]/10'
      : 'bg-white border-[#820b28]/40 shadow-xs ring-2 ring-[#820b28]/10';

  return (
    <div className="fixed inset-0 z-[100] bg-white overflow-y-auto overflow-x-hidden animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Botão neutro de Ver Comprovante */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => onOpenReceipt(order)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-[#35312F] bg-white hover:bg-stone-50 border border-stone-200 shadow-2xs transition cursor-pointer"
          >
            <Receipt className="w-3.5 h-3.5 text-stone-500" />
            <span>Ver Comprovante</span>
          </button>
        </div>

        {/* Cartão Principal de Status & Linha do Tempo */}
        <div className="relative overflow-visible bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-stone-200/80 space-y-6 mt-2">
          {/* Estrelas orgânicas decorativas no canto superior direito */}
          <svg
            viewBox="0 0 120 145"
            className="pointer-events-none select-none absolute -top-7 -right-2 sm:-top-10 sm:-right-8 w-20 sm:w-28 h-auto z-20"
            aria-hidden="true"
          >
            {/* Estrela grande */}
            <path
              d="M64 4 L71 34 L94 14 L78 43 L114 48 L79 62 L100 90 L70 73 L64 103 L54 73 L28 92 L45 61 L10 53 L47 42 L30 14 L57 34 Z"
              fill="#000000"
            />
            {/* Estrela menor abaixo */}
            <path
              d="M62 111 L66 123 L78 118 L68 128 L79 138 L65 132 L61 144 L58 132 L46 138 L55 128 L45 119 L58 123 Z"
              fill="#000000"
            />
          </svg>

          {/* Título, Descrição e Informações Centralizados */}
          <div className="text-center space-y-2 pt-1">
            <h2
              className="text-2xl sm:text-[32px] font-normal text-[#35312F] leading-tight text-center px-6 sm:px-10"
              style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
            >
              {trackingState.headline}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed text-center max-w-lg mx-auto">
              {trackingState.description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 bg-stone-50/80 border border-stone-200/80 text-stone-600 rounded-xl px-3 py-1.5 text-xs font-semibold">
                <User className="w-3.5 h-3.5 text-[#924529]" />
                <span>{order.customerName}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-stone-50/80 border border-stone-200/80 text-stone-600 rounded-xl px-3 py-1.5 text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 text-[#7e8b60]" />
                <span>{order.tableOrTakeaway}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-stone-50/80 border border-stone-200/80 text-stone-600 rounded-xl px-3 py-1.5 text-xs font-semibold">
                <CreditCard className="w-3.5 h-3.5 text-[#850D2C]" />
                <span>{order.paymentMethod}</span>
              </span>
            </div>
          </div>

          {/* Linha do Tempo em 4 Etapas (ou aviso de cancelamento) */}
          {trackingState.isCanceled ? (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900 space-y-1">
                <p className="font-bold">Pedido marcado como cancelado</p>
                <p className="text-rose-700">
                  Caso tenha ocorrido algum engano ou precise refazer seu pedido, fale com nossa equipe no balcão.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-1">
              <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${trackingState.progressPercent}%`,
                    backgroundColor:
                      order.status === 'pronto' || order.status === 'entregue'
                        ? '#7e8b60'
                        : '#820b28',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                {steps.map((step, index) => {
                  const isCompleted =
                    trackingState.stepIndex > index || order.status === 'entregue';
                  const isCurrent =
                    trackingState.stepIndex === index && order.status !== 'entregue';
                  const StepIcon = step.icon;

                  return (
                    <div
                      key={step.key}
                      className={`flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 p-3.5 rounded-2xl border transition-all ${
                        isCurrent
                          ? currentStepCardStyle
                          : isCompleted
                          ? 'bg-[#7e8b60]/[0.06] border-[#7e8b60]/35'
                          : 'bg-stone-50/60 border-stone-200/70 opacity-70'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          isCompleted
                            ? 'bg-[#7e8b60] text-white'
                            : isCurrent
                            ? currentStepCircleBg
                            : 'bg-white border border-stone-200 text-stone-400'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4 stroke-[3]" />
                        ) : (
                          <StepIcon className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`text-xs font-extrabold ${
                            isCurrent || isCompleted ? 'text-[#35312F]' : 'text-stone-500'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate">{step.subtitle}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Resumo dos Itens do Pedido (formato notinha com corte serrilhado) */}
        <div className="drop-shadow-[0_3px_5px_rgba(0,0,0,0.04)]">
          <div className="bg-white rounded-t-3xl p-5 sm:p-6 border-t border-x border-stone-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#35312F]">
                Itens do Pedido
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'itens'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500">
              <CreditCard className="w-3.5 h-3.5 text-[#924529]" />
              <span>{order.paymentMethod}</span>
            </span>
          </div>

          <div className="divide-y divide-stone-100">
            {order.items.map((item, idx) => {
              const showSizeSeparately =
                item.selectedSize &&
                !item.productName.toLowerCase().includes(item.selectedSize.toLowerCase());

              return (
                <div
                  key={`${item.productId}_${idx}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#850D2C] bg-[#850D2C]/10 px-2 py-0.5 rounded-md shrink-0">
                        {item.quantity}x
                      </span>
                      <span className="text-sm font-bold text-[#35312F] break-words">
                        {item.productName}
                      </span>
                    </div>

                    {showSizeSeparately && (
                      <p className="text-xs text-stone-500 pl-8">
                        Tamanho: {item.selectedSize}
                      </p>
                    )}

                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-8 pt-0.5">
                        {item.selectedAddons.map((addon, aIdx) => (
                          <span
                            key={`${addon}_${aIdx}`}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-50 text-stone-600 border border-stone-200"
                          >
                            + {addon}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.notes && (
                      <p className="text-xs italic text-[#924529] pl-8">
                        Obs: {item.notes}
                      </p>
                    )}
                  </div>

                  <span className="text-sm font-extrabold text-[#35312F] shrink-0">
                    {formatCurrencyBRL(item.subtotal || item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {order.notes && (
            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3.5 py-2.5 text-xs text-stone-700">
              <span className="font-bold text-[#924529]">Observação geral: </span>
              <span>{order.notes}</span>
            </div>
          )}

          <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Total Pago
            </span>
            <span className="text-lg font-black text-[#35312F]">
              {formatCurrencyBRL(order.totalAmount)}
            </span>
          </div>
          </div>

          {/* Borda inferior serrilhada tipo notinha */}
          <div className="w-full h-[14px] -mt-[1px] overflow-hidden leading-none pointer-events-none">
            <svg
              className="w-full h-[14px] block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="tracking-receipt-zigzag"
                  width="20"
                  height="14"
                  patternUnits="userSpaceOnUse"
                >
                  <path d="M 0,0 L 20,0 L 20,2 L 10,12 L 0,2 Z" fill="#ffffff" />
                  <path
                    d="M 0,2 L 10,12 L 20,2"
                    fill="none"
                    stroke="#e2dfd9"
                    strokeWidth="1.25"
                    strokeLinejoin="miter"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="14" fill="url(#tracking-receipt-zigzag)" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
