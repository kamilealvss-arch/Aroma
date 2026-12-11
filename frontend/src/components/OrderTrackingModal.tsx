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
    ? 'bg-[#f6f8f0] border-[#7e8b60]/40'
    : order.status === 'preparando'
    ? 'bg-amber-50 border-[#c68e5b]/50'
    : 'bg-[#820b28]/10 border-[#820b28]/20';

  const statusBadgeStyle = trackingState.isCanceled
    ? 'bg-rose-100 text-rose-800 border-rose-200'
    : order.status === 'pronto' || order.status === 'entregue'
    ? 'bg-[#7e8b60] text-white border-[#626d4a]'
    : order.status === 'preparando'
    ? 'bg-[#c68e5b] text-white border-[#924529]/30'
    : 'bg-[#820b28] text-white border-[#820b28]';

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto animate-fade-in"
      style={{ backgroundColor: '#f6efdd' }}
    >
      {/* Faixa Verde Superior da Identidade Visual do Aroma */}
      <div
        className="sticky top-0 left-0 right-0 h-2.5 z-30"
        style={{ backgroundColor: '#7f8c61' }}
      />

      <div className="max-w-2xl mx-auto px-4 py-5 sm:py-8 space-y-5">
        {/* Cabeçalho de Navegação */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white text-[#5C4033] hover:text-[#2B1810] border border-[#D7CCC8] shadow-xs text-xs font-bold transition hover:bg-stone-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Cardápio</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#7e8b60]/30 text-[11px] font-bold text-[#4f583c] shadow-2xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  trackingState.isActive ? 'bg-[#7e8b60] animate-ping' : 'bg-stone-400'
                }`}
              />
              <span>{trackingState.isActive ? 'Ao vivo' : 'Finalizado'}</span>
            </span>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-stone-50 text-[#5C4033] border border-[#D7CCC8] text-xs font-bold shadow-2xs transition cursor-pointer disabled:opacity-60"
              title="Atualizar status agora"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar acompanhamento"
              className="p-2 rounded-full bg-white hover:bg-stone-50 text-[#5C4033] border border-[#D7CCC8] shadow-2xs transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Seletor caso existam vários pedidos ativos */}
        {selectableOrders.length > 1 && (
          <div className="bg-white/90 border border-[#D7CCC8] rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
            <span className="text-xs font-bold text-[#5C4033]">
              Acompanhando pedido:
            </span>
            <select
              value={order.id}
              onChange={(e) => onSelectOrder(e.target.value)}
              className="text-xs font-bold bg-[#f6efdd] text-[#2B1810] border border-[#c68e5b]/50 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#820b28] cursor-pointer"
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

        {/* Cartão Principal do Status em Tempo Real */}
        <div className="bg-white rounded-[28px] border border-[#E2D9CF] shadow-lg overflow-hidden">
          <div className="p-6 sm:p-7 space-y-6">
            {/* Linha Superior: Número, Status Badge e Tempo Decorrido */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#2B1810] text-[#f6efdd]">
                  Pedido #{orderDisplayNumber}
                </span>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${statusBadgeStyle}`}
                >
                  {trackingState.badgeLabel}
                </span>
              </div>

              <span className="text-xs font-semibold text-[#5A4B42] bg-[#FAF8F5] px-3 py-1 rounded-full border border-[#E2D9CF]">
                {elapsed.text}
              </span>
            </div>

            {/* Bloco Hero com Ícone, Título Amarego e Descrição */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
              <div
                className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 shadow-xs ${heroIconContainerStyle}`}
              >
                {renderHeroIcon()}
              </div>

              <div className="space-y-1.5 flex-1">
                <h1 className="font-['Amarego'] text-2xl sm:text-3xl text-[#2B1810] leading-tight">
                  {trackingState.headline}
                </h1>
                <p className="text-sm text-[#5A4B42] leading-relaxed">
                  {trackingState.description}
                </p>

                <div className="pt-1.5 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#5C4033]">
                  <span className="inline-flex items-center gap-1 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#E2D9CF] font-medium">
                    <User className="w-3.5 h-3.5 text-[#924529]" />
                    <span>{order.customerName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#E2D9CF] font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#7e8b60]" />
                    <span>{order.tableOrTakeaway}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Linha do Tempo de 4 Etapas (ou Alerta de Cancelamento) */}
            {trackingState.isCanceled ? (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900 space-y-1">
                  <p className="font-bold">Pedido marcado como cancelado</p>
                  <p className="text-rose-700">
                    Caso tenha ocorrido algum engano ou precise refazer seu pedido, entre em contato com a equipe no balcão.
                  </p>
                </div>
              </div>
            ) : (
              <div className="pt-2">
                {/* Barra de Progresso */}
                <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden mb-5">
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

                {/* Etapas */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {steps.map((step, index) => {
                    const isCompleted = trackingState.stepIndex > index || order.status === 'entregue';
                    const isCurrent = trackingState.stepIndex === index && order.status !== 'entregue';
                    const StepIcon = step.icon;

                    return (
                      <div
                        key={step.key}
                        className={`flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 p-3 rounded-2xl border transition-all ${
                          isCurrent
                            ? 'bg-[#FAF8F5] border-[#c68e5b] shadow-xs ring-2 ring-[#c68e5b]/20'
                            : isCompleted
                            ? 'bg-[#f6f8f0]/70 border-[#7e8b60]/30'
                            : 'bg-stone-50/60 border-stone-100 opacity-65'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isCompleted
                              ? 'bg-[#7e8b60] text-white'
                              : isCurrent
                              ? 'bg-[#820b28] text-white ring-4 ring-[#820b28]/15'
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
                              isCurrent || isCompleted ? 'text-[#2B1810]' : 'text-stone-500'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-[11px] text-[#7A6C62] truncate">
                            {step.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detalhes e Itens do Pedido */}
        <div className="bg-white rounded-[28px] border border-[#E2D9CF] shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#5C4033]">
              Itens do Pedido ({order.items.reduce((acc, item) => acc + item.quantity, 0)})
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A6C62]">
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
                      <span className="text-xs font-extrabold text-[#820b28] bg-[#820b28]/10 px-2 py-0.5 rounded-md shrink-0">
                        {item.quantity}x
                      </span>
                      <span className="text-sm font-bold text-[#2B1810] break-words">
                        {item.productName}
                      </span>
                    </div>

                    {showSizeSeparately && (
                      <p className="text-xs text-[#7A6C62] pl-8">
                        Tamanho: {item.selectedSize}
                      </p>
                    )}

                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-8 pt-0.5">
                        {item.selectedAddons.map((addon, aIdx) => (
                          <span
                            key={`${addon}_${aIdx}`}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FAF8F5] text-[#5C4033] border border-[#E2D9CF]"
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

                  <span className="text-sm font-extrabold text-[#2B1810] shrink-0">
                    {formatCurrencyBRL(item.subtotal || item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {order.notes && (
            <div className="rounded-xl bg-[#FAF8F5] border border-[#E2D9CF] px-3.5 py-2.5 text-xs text-[#5C4033]">
              <span className="font-bold text-[#924529]">Observação geral: </span>
              <span>{order.notes}</span>
            </div>
          )}

          <div className="pt-3 border-t border-dashed border-[#D1C7BD] flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5A4B42]">
              Total Pago
            </span>
            <span className="text-lg font-black text-[#2B1810]">
              {formatCurrencyBRL(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Botões de Ação no Rodapé */}
        <div className="flex flex-col sm:flex-row gap-3 pb-6">
          <button
            type="button"
            onClick={() => onOpenReceipt(order)}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm text-[#5C4033] bg-white hover:bg-stone-50 border border-[#D7CCC8] shadow-sm transition cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Ver Comprovante</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm text-white bg-[#5C4033] hover:bg-[#4A3226] shadow-md transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Cardápio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
