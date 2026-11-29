import { calculateChange, formatPrice } from './formatCurrency.js';

/**
 * Genera el enlace estándar de Google Maps para coordenadas GPS.
 * @param {number} lat
 * @param {number} lng
 * @returns {string}
 */
export function buildGoogleMapsUrl(lat, lng) {
  const cleanLat = Number(lat).toFixed(6);
  const cleanLng = Number(lng).toFixed(6);
  return `https://maps.google.com/?q=${cleanLat},${cleanLng}`;
}

/**
 * Construye el mensaje completo y ordenado listo para enviarse por WhatsApp.
 */
export function buildWhatsAppMessage({
  businessName,
  items = [],
  generalNote = '',
  customerName = '',
  deliveryType = 'pickup',
  deliveryLabel = '',
  gpsUrl = '',
  addressReference = '',
  paymentMethod = 'cash',
  cashGiven = '',
  total = 0,
  currencySymbol = '$',
  subtotalDisclaimer = '',
}) {
  const lines = [];

  lines.push(`*Nuevo pedido - ${businessName}*`);
  lines.push('');

  lines.push('*Detalle del pedido:*');
  items.forEach((item, index) => {
    const lineTotal = item.price * item.quantity;
    const variantPart = item.variant?.label ? ` (${item.variant.label})` : '';
    lines.push(
      `${index + 1}. ${item.quantity}x ${item.name}${variantPart} (${formatPrice(
        lineTotal,
        currencySymbol
      )})`
    );
    if (Array.isArray(item.combo) && item.combo.length > 0) {
      item.combo.forEach((group) => {
        const choicesText = group.choices
          .map((c) => `${c.quantity}x ${c.label}`)
          .join(', ');
        lines.push(`   • ${group.label}: ${choicesText}`);
      });
    }
    if (Array.isArray(item.extras) && item.extras.length > 0) {
      const extrasText = item.extras
        .map((e) => `${e.label} (+${formatPrice(e.price, currencySymbol)})`)
        .join(', ');
      lines.push(`   Extras: ${extrasText}`);
    }
    if (item.note && item.note.trim()) {
      lines.push(`   Nota/Alergia: ${item.note.trim()}`);
    }
  });

  if (generalNote && generalNote.trim()) {
    lines.push('');
    lines.push(`*Nota general / Alergias:* ${generalNote.trim()}`);
  }

  lines.push('');
  lines.push(`*Cliente:* ${customerName.trim()}`);

  const isDelivery = deliveryType === 'delivery';
  const resolvedDelivery =
    deliveryLabel?.trim() || (isDelivery ? 'Envío a domicilio' : 'Recoger en local');
  lines.push(`*Modalidad:* ${resolvedDelivery}`);

  if (isDelivery) {
    if (gpsUrl && gpsUrl.trim()) {
      lines.push(`*Ubicación GPS:* ${gpsUrl.trim()}`);
    }
    if (addressReference && addressReference.trim()) {
      lines.push(`*Referencia / Dirección:* ${addressReference.trim()}`);
    }
  }

  lines.push('');
  if (paymentMethod === 'transfer') {
    lines.push('*Método de pago:* Transferencia');
  } else {
    lines.push('*Método de pago:* Efectivo');
    const changeInfo = calculateChange(total, cashGiven);
    if (changeInfo.hasValue && changeInfo.isValid) {
      lines.push(
        `*Paga con:* ${formatPrice(changeInfo.cashGiven, currencySymbol)} (Cambio: ${formatPrice(
          changeInfo.change,
          currencySymbol
        )})`
      );
    }
  }

  lines.push(`*Subtotal estimado:* ${formatPrice(total, currencySymbol)}`);
  if (subtotalDisclaimer && subtotalDisclaimer.trim()) {
    lines.push(`_${subtotalDisclaimer.trim()}_`);
  }

  return lines.join('\n');
}

/**
 * Construye el enlace https://wa.me/... con el texto codificado.
 */
export function buildWhatsAppUrl({ countryCode = '52', phone, message }) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  const fullNumber = digits.startsWith(countryCode) ? digits : `${countryCode}${digits}`;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}
