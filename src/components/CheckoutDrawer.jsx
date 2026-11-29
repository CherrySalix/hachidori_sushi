import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  Send,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { calculateChange, formatPrice } from '../utils/formatCurrency.js';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp.js';

export function CheckoutDrawer({
  isOpen,
  onClose,
  config,
  items,
  generalNote,
  onGeneralNoteChange,
  subtotal,
  onUpdateQuantity,
  onUpdateItemNote,
  onRemoveItem,
  onClearCart,
}) {
  const primaryPhone =
    config.whatsappNumbers.find((n) => n.isPrimary)?.phone ||
    config.whatsappNumbers[0]?.phone ||
    '';

  const deliveryOptions =
    Array.isArray(config.deliveryOptions) && config.deliveryOptions.length > 0
      ? config.deliveryOptions
      : [
          { id: 'pickup', label: 'Recoger en local', description: '' },
          { id: 'delivery', label: 'Envío a domicilio', description: '' },
        ];

  const [customerName, setCustomerName] = useState('');
  const [nameError, setNameError] = useState('');
  const [deliveryType, setDeliveryType] = useState(deliveryOptions[0].id);
  const [addressReference, setAddressReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashGiven, setCashGiven] = useState('');
  const [copied, setCopied] = useState(false);

  const geo = useGeolocation();
  const currencySymbol = config.business.currencySymbol;
  const activeDeliveryOption =
    deliveryOptions.find((opt) => opt.id === deliveryType) || deliveryOptions[0];

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const changeInfo = useMemo(
    () => calculateChange(subtotal, cashGiven),
    [subtotal, cashGiven]
  );

  const messagePreview = useMemo(
    () =>
      buildWhatsAppMessage({
        businessName: config.business.name,
        items,
        generalNote,
        customerName: customerName || '(Tu nombre)',
        deliveryType: activeDeliveryOption.id,
        deliveryLabel: activeDeliveryOption.label,
        gpsUrl: geo.location?.url || '',
        addressReference,
        paymentMethod,
        cashGiven,
        total: subtotal,
        currencySymbol,
        subtotalDisclaimer: config.business.subtotalDisclaimer,
      }),
    [
      config.business.name,
      config.business.subtotalDisclaimer,
      items,
      generalNote,
      customerName,
      activeDeliveryOption.id,
      activeDeliveryOption.label,
      geo.location?.url,
      addressReference,
      paymentMethod,
      cashGiven,
      subtotal,
      currencySymbol,
    ]
  );

  if (!isOpen) return null;

  const validateAndBuildUrl = () => {
    if (!customerName.trim()) {
      setNameError('Por favor ingresa tu nombre para identificar el pedido.');
      return null;
    }
    setNameError('');

    const message = buildWhatsAppMessage({
      businessName: config.business.name,
      items,
      generalNote,
      customerName,
      deliveryType: activeDeliveryOption.id,
      deliveryLabel: activeDeliveryOption.label,
      gpsUrl: geo.location?.url || '',
      addressReference,
      paymentMethod,
      cashGiven,
      total: subtotal,
      currencySymbol,
      subtotalDisclaimer: config.business.subtotalDisclaimer,
    });

    return buildWhatsAppUrl({
      countryCode: config.business.countryCode,
      phone: primaryPhone,
      message,
    });
  };

  const handleConfirmWhatsApp = (e) => {
    e.preventDefault();
    const url = validateAndBuildUrl();
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = async () => {
    if (!customerName.trim()) {
      setNameError('Por favor ingresa tu nombre antes de copiar el pedido.');
      return;
    }
    setNameError('');
    try {
      await navigator.clipboard.writeText(messagePreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[var(--brand-bg)] shadow-2xl sm:h-full sm:max-h-none sm:max-w-xl sm:rounded-none sm:rounded-l-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header fijo del drawer */}
        <div
          className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-white"
          style={{ backgroundColor: 'var(--brand-dark)' }}
        >
          <div>
            <h2 id="checkout-drawer-title" className="text-lg font-extrabold sm:text-xl">
              Tu pedido · {config.business.name}
            </h2>
            <p className="text-xs text-white/75">
              Revisa tus platillos, agrega cambios y envía por WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar resumen de pedido"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo scrollable + Footer fijo fuera del área de scroll */}
        <form
          onSubmit={handleConfirmWhatsApp}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-black/10 bg-white p-8 text-center">
              <p className="text-base font-bold text-[var(--brand-ink)]">
                Tu carrito está vacío
              </p>
              <p className="mt-1 text-sm text-[var(--brand-muted)]">
                {config.uiText?.emptyCartHint ||
                  'Agrega platillos desde el catálogo para armar tu pedido.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold text-white"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                Volver al menú
              </button>
            </div>
          ) : (
            <>
              {/* 1. Resumen de artículos */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--brand-muted)]">
                    Platillos ({items.reduce((acc, i) => acc + i.quantity, 0)})
                  </h3>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Vaciar carrito
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={item.lineId}
                      className="rounded-2xl border border-black/8 bg-white p-3.5 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              width={56}
                              height={56}
                              className="h-14 w-14 shrink-0 rounded-xl bg-black/5 object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-[var(--brand-ink)]">{item.name}</p>
                            {item.variant?.label && (
                              <p className="text-xs font-medium text-[var(--brand-muted)]">
                                {item.variant.label}
                              </p>
                            )}
                            <p
                              className="tabular-nums text-sm font-bold"
                              style={{ color: 'var(--brand-primary)' }}
                            >
                              {formatPrice(item.price * item.quantity, currencySymbol)}
                              {item.quantity > 1 && (
                                <span className="ml-1.5 text-xs font-normal text-[var(--brand-muted)]">
                                  ({formatPrice(item.price, currencySymbol)} c/u)
                                </span>
                              )}
                            </p>
                            {Array.isArray(item.combo) && item.combo.length > 0 && (
                              <ul className="mt-1 space-y-0.5 text-xs text-[var(--brand-muted)]">
                                {item.combo.map((group) => (
                                  <li key={group.groupId}>
                                    <strong className="font-semibold text-[var(--brand-ink)]">
                                      {group.label}:
                                    </strong>{' '}
                                    {group.choices
                                      .map((c) => `${c.quantity}x ${c.label}`)
                                      .join(', ')}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {Array.isArray(item.extras) && item.extras.length > 0 && (
                              <p className="mt-1 text-xs text-[var(--brand-muted)]">
                                <strong className="font-semibold text-[var(--brand-ink)]">Extras:</strong>{' '}
                                {item.extras
                                  .map((e) => `${e.label} (+${formatPrice(e.price, currencySymbol)})`)
                                  .join(', ')}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center rounded-xl border border-black/12 bg-[var(--brand-bg)]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.lineId, -1)}
                              aria-label={`Quitar uno de ${item.name}`}
                              className="flex h-11 w-10 items-center justify-center rounded-l-xl hover:bg-black/5"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="tabular-nums min-w-6 text-center text-sm font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.lineId, 1)}
                              aria-label={`Agregar uno más de ${item.name}`}
                              className="flex h-11 w-10 items-center justify-center rounded-r-xl hover:bg-black/5"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.lineId)}
                            aria-label={`Eliminar ${item.name}`}
                            className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--brand-muted)] transition hover:bg-red-50 hover:text-[var(--brand-primary)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Nota/Alergia editable por producto */}
                      <div className="mt-2.5">
                        <input
                          type="text"
                          value={item.note}
                          onChange={(e) => onUpdateItemNote(item.lineId, e.target.value)}
                          placeholder={
                            config.uiText?.itemNotePlaceholder ||
                            'Cambios o alergias para este platillo…'
                          }
                          aria-label={`Nota para ${item.name}`}
                          className="min-h-[44px] w-full rounded-xl border border-black/10 bg-[var(--brand-bg)] px-3 py-2 text-xs text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:border-[var(--brand-secondary)] focus:bg-white focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]/25 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 2. Nota general del pedido */}
              <section className="rounded-2xl border border-black/8 bg-white p-4">
                <label
                  htmlFor="general-order-note"
                  className="block text-sm font-bold text-[var(--brand-ink)]"
                >
                  Nota general del pedido / Alergias
                </label>
                <textarea
                  id="general-order-note"
                  rows={2}
                  value={generalNote}
                  onChange={(e) => onGeneralNoteChange(e.target.value)}
                  placeholder={
                    config.uiText?.generalNotePlaceholder ||
                    'Ej. Alergias, salsas extras, cubiertos extra, etc.'
                  }
                  className="mt-2 w-full rounded-xl border border-black/12 bg-[var(--brand-bg)] px-3.5 py-2.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:border-[var(--brand-secondary)] focus:bg-white focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]/25 focus:outline-none"
                />
              </section>

              {/* 3. Datos del cliente y línea de WhatsApp */}
              <section className="space-y-4 rounded-2xl border border-black/8 bg-white p-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-sm font-bold text-[var(--brand-ink)]"
                  >
                    Tu nombre <span style={{ color: 'var(--brand-primary)' }}>*</span>
                  </label>
                  <input
                    id="customer-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Ej. María González"
                    className={`mt-1.5 min-h-[44px] w-full rounded-xl border bg-[var(--brand-bg)] px-3.5 py-2.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:bg-white focus-visible:ring-2 focus:outline-none ${
                      nameError
                        ? 'border-red-500 focus:border-red-600 focus-visible:ring-red-500/25'
                        : 'border-black/15 focus:border-[var(--brand-primary)] focus-visible:ring-[var(--brand-primary)]/25'
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {nameError}
                    </p>
                  )}
                </div>
              </section>

              {/* 4. Modalidad de entrega + GPS */}
              <section className="space-y-3.5 rounded-2xl border border-black/8 bg-white p-4">
                <span className="block text-sm font-bold text-[var(--brand-ink)]">
                  Tipo de entrega
                </span>

                <div
                  className={`grid grid-cols-1 gap-2.5 ${
                    deliveryOptions.length > 1 ? 'sm:grid-cols-2' : ''
                  }`}
                >
                  {deliveryOptions.map((option) => {
                    const isSelected = activeDeliveryOption.id === option.id;
                    const Icon = option.id === 'delivery' ? Truck : Store;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setDeliveryType(option.id)}
                        className={`flex min-h-[52px] items-center gap-3 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/8'
                            : 'border-black/12 bg-[var(--brand-bg)]'
                        }`}
                      >
                        <Icon
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0"
                          style={{
                            color: isSelected ? 'var(--brand-primary)' : 'var(--brand-muted)',
                          }}
                        />
                        <div>
                          <p className="text-sm font-bold text-[var(--brand-ink)]">
                            {option.label}
                          </p>
                          {option.description && (
                            <p className="text-xs text-[var(--brand-muted)]">
                              {option.description}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Sección de Ubicación GPS cuando elige Envío a domicilio */}
                {activeDeliveryOption.id === 'delivery' && (
                  <div className="space-y-3 rounded-xl border border-black/10 bg-[var(--brand-bg)] p-3.5">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={geo.requestLocation}
                        disabled={geo.status === 'loading'}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                        style={{ backgroundColor: 'var(--brand-secondary)' }}
                      >
                        {geo.status === 'loading'
                          ? 'Obteniendo ubicación GPS...'
                          : '📍 Compartir mi ubicación GPS'}
                      </button>

                      {geo.status === 'success' && geo.location && (
                        <div className="rounded-xl border border-emerald-600/25 bg-white p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-emerald-700">
                              ✓ Ubicación lista para enviar
                            </span>
                            <button
                              type="button"
                              onClick={geo.clearLocation}
                              className="font-semibold text-[var(--brand-muted)] hover:underline"
                            >
                              Quitar
                            </button>
                          </div>
                          <p className="tabular-nums mt-1 text-[var(--brand-muted)]">
                            Coordenadas: {geo.location.lat}, {geo.location.lng}
                            {geo.location.accuracy ? ` (±${geo.location.accuracy} m)` : ''}
                          </p>
                          <a
                            href={geo.location.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 font-bold underline"
                            style={{ color: 'var(--brand-secondary)' }}
                          >
                            Ver en Google Maps
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}

                      {geo.status === 'error' && geo.errorMessage && (
                        <p className="flex items-start gap-1.5 rounded-xl bg-amber-50 p-2.5 text-xs font-medium text-amber-900">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>{geo.errorMessage}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="address-reference"
                        className="block text-xs font-bold text-[var(--brand-ink)]"
                      >
                        Referencia de domicilio o enlace de Maps manual (opcional)
                      </label>
                      <input
                        id="address-reference"
                        type="text"
                        value={addressReference}
                        onChange={(e) => setAddressReference(e.target.value)}
                        placeholder={
                          config.uiText?.addressReferencePlaceholder ||
                          'Ej. Casa azul, portón negro o pega un link de Maps'
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] focus:border-[var(--brand-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-secondary)]/25 focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* 5. Método de pago */}
              <section className="space-y-3.5 rounded-2xl border border-black/8 bg-white p-4">
                <span className="block text-sm font-bold text-[var(--brand-ink)]">
                  Método de pago
                </span>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`min-h-[46px] rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                      paymentMethod === 'cash'
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/8 text-[var(--brand-ink)]'
                        : 'border-black/12 bg-[var(--brand-bg)] text-[var(--brand-muted)]'
                    }`}
                  >
                    Efectivo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transfer')}
                    className={`min-h-[46px] rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                      paymentMethod === 'transfer'
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/8 text-[var(--brand-ink)]'
                        : 'border-black/12 bg-[var(--brand-bg)] text-[var(--brand-muted)]'
                    }`}
                  >
                    Transferencia
                  </button>
                </div>

                {paymentMethod === 'cash' ? (
                  <div className="rounded-xl border border-black/10 bg-[var(--brand-bg)] p-3.5">
                    <label
                      htmlFor="cash-given"
                      className="block text-xs font-bold text-[var(--brand-ink)]"
                    >
                      ¿Con cuánto pagas? (opcional, para llevar cambio)
                    </label>
                    <input
                      id="cash-given"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="decimal"
                      value={cashGiven}
                      onChange={(e) => setCashGiven(e.target.value)}
                      placeholder={`Ej. 500 (Subtotal estimado: ${formatPrice(
                        subtotal,
                        currencySymbol
                      )})`}
                      className="tabular-nums mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm text-[var(--brand-ink)] focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/25 focus:outline-none"
                    />
                    {changeInfo.hasValue && (
                      <p
                        className={`tabular-nums mt-2 text-xs font-bold ${
                          changeInfo.isValid ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {changeInfo.isValid
                          ? `Cambio a entregar: ${formatPrice(
                              changeInfo.change,
                              currencySymbol
                            )}`
                          : `Faltan ${formatPrice(
                              changeInfo.shortfall,
                              currencySymbol
                            )} para cubrir el total.`}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-black/10 bg-[var(--brand-bg)] p-3 text-xs leading-relaxed text-[var(--brand-muted)]">
                    {config.business.transferNote}
                  </p>
                )}
              </section>
            </>
          )}

          </div>

          {/* Footer fijo cuando hay productos */}
          {items.length > 0 && (
            <div className="shrink-0 border-t border-black/10 bg-white px-4 py-4 shadow-[0_-6px_20px_rgba(0,0,0,0.06)] sm:px-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--brand-muted)]">
                  Subtotal estimado
                </span>
                <span
                  className="tabular-nums text-2xl font-extrabold"
                  style={{ color: 'var(--brand-ink)' }}
                >
                  {formatPrice(subtotal, currencySymbol)}
                </span>
              </div>
              {config.business.subtotalDisclaimer && (
                <p className="mt-1.5 mb-3 text-[11px] leading-relaxed text-[var(--brand-muted)]">
                  {config.business.subtotalDisclaimer}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  title="Copiar pedido al portapapeles"
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-[var(--brand-bg)] px-3.5 py-3 text-xs font-bold text-[var(--brand-ink)] transition hover:bg-black/5"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99]"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <Send className="h-4 w-4" />
                  Enviar pedido por WhatsApp
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
