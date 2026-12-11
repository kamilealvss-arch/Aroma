import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  CreditCard,
  Flame,
  MapPin,
  Receipt,
  RefreshCw,
  Sparkles,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { Order } from '../../../shared/types/index.ts';
import {
  formatCurrencyBRL,
  formatElapsedTime,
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
  activeOrders,
  onSelectOrder,
  onClose,
  onOpenReceipt,
  onRefresh,
}) => {
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Bloqueia rolagem da página enquanto a tela de acompanhamento estiver aberta
  useEffect(() => {
    if (!isOpen || !order) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, order?.id]);

  // Atualiza apenas o relógio visual local a cada 30s para manter o tempo decorrido preciso
  useEffect(() => {
    if (!isOpen || !order) return;
    setNowTick(Date.now());
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 30_000);
    return () => clearInterval(timer);
  }, [isOpen, order?.id]);

  const selectableOrders = useMemo(() => {
    if (!order) return activeOrders;
    const existsInActive = activeOrders.some((o) => o.id === order.id);
    return existsInActive ? activeOrders : [order, ...activeOrders];
  }, [activeOrders, order]);

  if (!isOpen || !order) return null;

  const trackingState = getOrderTrackingState(order);
  const elapsed = formatElapsedTime(order.createdAt, new Date(nowTick));
  const orderDisplayNumber = order.orderNumber
    ? String(order.orderNumber).padStart(4, '0')
    : order.id.slice(-5).toUpperCase();
  const totalItemsCount = order.items.reduce((acc, item) => acc + item.quantity, 0);

  const handleManualRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
      setNowTick(Date.now());
    } finally {
      setIsRefreshing(false);
    }
  };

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

  const renderHeroIcon = () => {
    if (trackingState.isCanceled) {
      return <XCircle className="w-7 h-7 text-rose-600" />;
    }
    if (order.status === 'entregue') {
      return <CheckCircle2 className="w-7 h-7 text-[#626d4a]" />;
    }
    if (order.status === 'pronto') {
      return <Sparkles className="w-7 h-7 text-[#626d4a] animate-pulse" />;
    }
    if (order.status === 'preparando') {
      return <Flame className="w-7 h-7 text-[#924529] animate-pulse" />;
    }
    return <Coffee className="w-7 h-7 text-[#820b28]" />;
  };

  const heroIconContainerStyle = trackingState.isCanceled
    ? 'bg-rose-50 border-rose-200'
    : order.status === 'pronto' || order.status === 'entregue'
    ? 'bg-[#7e8b60]/10 border-[#7e8b60]/30'
    : order.status === 'preparando'
    ? 'bg-[#924529]/10 border-[#924529]/25'
    : 'bg-[#820b28]/10 border-[#820b28]/20';

  const statusBadgeStyle = trackingState.isCanceled
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : order.status === 'pronto' || order.status === 'entregue'
    ? 'bg-[#7e8b60]/15 text-[#4f583c] border-[#7e8b60]/35'
    : order.status === 'preparando'
    ? 'bg-[#924529]/10 text-[#924529] border-[#924529]/25'
    : 'bg-[#820b28]/10 text-[#850D2C] border-[#820b28]/20';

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
    <div className="fixed inset-0 z-[100] bg-white overflow-y-auto animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Cabeçalho Padrão Aroma */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xs border border-stone-200/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <nav className="flex items-center space-x-1.5 text-xs text-stone-400 font-medium">
                <button
                  type="button"
                  onClick={onClose}
                  className="hover:text-[#820b28] font-bold transition cursor-pointer"
                >
                  Cardápio Digital
                </button>
                <span>/</span>
                <span className="text-[#850D2C] font-semibold">Acompanhamento ao Vivo</span>
              </nav>

              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className="text-2xl sm:text-3xl font-normal text-[#35312F] tracking-tight"
                  style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
                >
                  Acompanhar Pedido
                </h1>

                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-stone-900 text-white">
                  #{orderDisplayNumber}
                </span>

                <span className="inline-flex items-center gap-1.5 font-semibold text-stone-600 bg-stone-100/80 px-2.5 py-0.5 rounded-full border border-stone-200/80 text-[11px]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      trackingState.isActive ? 'bg-[#7e8b60] animate-ping' : 'bg-stone-400'
                    }`}
                  />
                  <span>{trackingState.isActive ? 'Ao vivo' : 'Finalizado'}</span>
                </span>

                <span className="inline-flex items-center font-medium text-stone-500 bg-stone-100/80 px-2.5 py-0.5 rounded-full border border-stone-200/80 text-[11px]">
                  {elapsed.text}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full text-xs font-bold border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 transition shadow-2xs cursor-pointer disabled:opacity-60"
                title="Atualizar status agora"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenReceipt(order)}
                className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full text-xs font-semibold text-[#850D2C] bg-[#850D2C]/10 hover:bg-[#850D2C] hover:text-white border border-[#850D2C]/20 shadow-2xs transition cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>Ver Comprovante</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 h-8.5 px-4 rounded-full text-xs font-bold bg-[#820b28] hover:bg-[#680820] text-white shadow-xs transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Cardápio</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar acompanhamento"
                className="p-2 rounded-full bg-stone-100/80 hover:bg-stone-200 text-stone-500 hover:text-stone-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Seletor caso existam vários pedidos ativos */}
          {selectableOrders.length > 1 && (
            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs font-semibold text-stone-500">
                Selecionar outro pedido em andamento:
              </span>
              <select
                value={order.id}
                onChange={(e) => onSelectOrder(e.target.value)}
                className="text-xs font-bold bg-stone-50 text-[#35312F] border border-stone-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#820b28]/25 cursor-pointer"
              >
                {selectableOrders.map((ord) => {
                  const num = ord.orderNumber
                    ? String(ord.orderNumber).padStart(4, '0')
                    : ord.id.slice(-5).toUpperCase();
                  return (
                    <option key={ord.id} value={ord.id}>
                      Pedido #{num} • {ord.customerName} ({getOrderTrackingState(ord).badgeLabel})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {/* Cartão Principal de Status & Linha do Tempo */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xs border border-stone-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${heroIconContainerStyle}`}
              >
                {renderHeroIcon()}
              </div>

              <div className="space-y-1">
                <h2
                  className="text-xl sm:text-2xl font-normal text-[#35312F] leading-tight"
                  style={{ fontFamily: "'Amarego', 'Abril Fatface', Georgia, serif" }}
                >
                  {trackingState.headline}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                  {trackingState.description}
                </p>
              </div>
            </div>

            <span
              className={`self-start shrink-0 text-xs font-bold px-3 py-1 rounded-full border ${statusBadgeStyle}`}
            >
              {trackingState.badgeLabel}
            </span>
          </div>

          {/* Informações do Cliente, Local e Pagamento */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-stone-50 border border-stone-200/80 text-stone-700 rounded-xl px-3 py-1.5 text-xs font-semibold">
              <User className="w-3.5 h-3.5 text-[#924529]" />
              <span>{order.customerName}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-stone-50 border border-stone-200/80 text-stone-700 rounded-xl px-3 py-1.5 text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-[#7e8b60]" />
              <span>{order.tableOrTakeaway}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-stone-50 border border-stone-200/80 text-stone-700 rounded-xl px-3 py-1.5 text-xs font-semibold">
              <CreditCard className="w-3.5 h-3.5 text-[#850D2C]" />
              <span>{order.paymentMethod}</span>
            </span>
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
                    background:
                      order.status === 'pronto' || order.status === 'entregue'
                        ? '#7e8b60'
                        : 'linear-gradient(90deg, #820b28 0%, #c68e5b 100%)',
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

        {/* Resumo dos Itens do Pedido */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-stone-200/80 space-y-4">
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

        {/* Rodapé Mobile */}
        <div className="sm:hidden flex flex-col gap-2.5 pb-4">
          <button
            type="button"
            onClick={() => onOpenReceipt(order)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full font-semibold text-xs text-[#850D2C] bg-[#850D2C]/10 hover:bg-[#850D2C] hover:text-white border border-[#850D2C]/20 transition cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Ver Comprovante</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full font-bold text-xs text-white bg-[#820b28] hover:bg-[#680820] shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Cardápio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
