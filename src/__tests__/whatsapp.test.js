import { describe, expect, it } from 'vitest';
import {
  buildGoogleMapsUrl,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp.js';
import { calculateChange, formatPrice } from '../utils/formatCurrency.js';

describe('formatCurrency & calculateChange', () => {
  it('formats MXN prices cleanly', () => {
    expect(formatPrice(155)).toBe('$155');
    expect(formatPrice(155.5)).toBe('$155.50');
  });

  it('computes cash change and shortfall accurately', () => {
    expect(calculateChange(240, '500')).toEqual({
      hasValue: true,
      isValid: true,
      cashGiven: 500,
      change: 260,
      shortfall: 0,
    });

    expect(calculateChange(240, '200')).toEqual({
      hasValue: true,
      isValid: false,
      cashGiven: 200,
      change: 0,
      shortfall: 40,
    });
  });
});

describe('WhatsApp builder', () => {
  it('generates exact Google Maps URL format', () => {
    expect(buildGoogleMapsUrl(19.4326, -99.1332)).toBe(
      'https://maps.google.com/?q=19.432600,-99.133200'
    );
  });

  it('builds complete WhatsApp message with extras, notes, GPS, cash change, and subtotal disclaimer', () => {
    const message = buildWhatsAppMessage({
      businessName: 'Hachidori Sushi',
      items: [
        {
          id: 'gohan-hachidori',
          name: 'Gohan Hachidori',
          quantity: 1,
          price: 170,
          extras: [
            { id: 'extra-pollo', label: 'Pollo (plancha o empanizado)', price: 40 },
            { id: 'extra-salsa', label: 'Salsa extra', price: 15 },
          ],
          note: 'Salsa aparte',
        },
      ],
      generalNote: 'Incluir 2 pares de palillos',
      customerName: 'Ana López',
      deliveryType: 'delivery',
      deliveryLabel: 'Envío a domicilio (Mandadito)',
      gpsUrl: 'https://maps.google.com/?q=19.432600,-99.133200',
      addressReference: 'Casa azul portón negro',
      paymentMethod: 'cash',
      cashGiven: '500',
      total: 170,
      currencySymbol: '$',
      subtotalDisclaimer: 'Subtotal estimado: no incluye costo de mandadito.',
    });

    expect(message).toContain('1. 1x Gohan Hachidori ($170)');
    expect(message).toContain(
      'Extras: Pollo (plancha o empanizado) (+$40), Salsa extra (+$15)'
    );
    expect(message).toContain('Nota/Alergia: Salsa aparte');
    expect(message).toContain('*Nota general / Alergias:* Incluir 2 pares de palillos');
    expect(message).toContain('*Cliente:* Ana López');
    expect(message).toContain('*Modalidad:* Envío a domicilio (Mandadito)');
    expect(message).toContain('*Ubicación GPS:* https://maps.google.com/?q=19.432600,-99.133200');
    expect(message).toContain('*Referencia / Dirección:* Casa azul portón negro');
    expect(message).toContain('*Método de pago:* Efectivo');
    expect(message).toContain('*Paga con:* $500 (Cambio: $330)');
    expect(message).toContain('*Subtotal estimado:* $170');
    expect(message).toContain('_Subtotal estimado: no incluye costo de mandadito._');
  });

  it('builds WhatsApp message for pickup with transfer payment without GPS link', () => {
    const message = buildWhatsAppMessage({
      businessName: 'Hachidori Sushi',
      items: [
        {
          id: 'cafe-latte',
          name: 'Latte',
          quantity: 1,
          price: 75,
          variant: { id: 'grande', label: 'Grande' },
          note: '',
        },
      ],
      generalNote: '',
      customerName: 'Carlos Méndez',
      deliveryType: 'pickup',
      deliveryLabel: 'Recoger en tienda',
      gpsUrl: 'https://maps.google.com/?q=19.432600,-99.133200',
      addressReference: 'Ignorar en pickup',
      paymentMethod: 'transfer',
      cashGiven: '',
      total: 75,
    });

    expect(message).toContain('1. 1x Latte (Grande) ($75)');
    expect(message).toContain('*Modalidad:* Recoger en tienda');
    expect(message).not.toContain('Ubicación GPS');
    expect(message).toContain('*Método de pago:* Transferencia');
    expect(message).toContain('*Subtotal estimado:* $75');
  });

  it('includes combo selections cleanly in WhatsApp message', () => {
    const message = buildWhatsAppMessage({
      businessName: 'Hachidori Sushi',
      items: [
        {
          id: 'promo-pareja',
          name: 'Promo Pareja',
          quantity: 1,
          price: 360,
          combo: [
            {
              groupId: 'rollos',
              label: 'Elige 2 rollos (Frescos o Empanizados)',
              choices: [
                { label: 'California Roll', quantity: 1 },
                { label: 'Ebi Roll', quantity: 1 },
              ],
            },
            {
              groupId: 'bebidas',
              label: 'Elige 2 bebidas naturales (500 ml)',
              choices: [
                { label: 'Horchata', quantity: 1 },
                { label: 'Jamaica', quantity: 1 },
              ],
            },
          ],
          note: '',
        },
      ],
      customerName: 'Luis Pérez',
      deliveryType: 'pickup',
      deliveryLabel: 'Recoger en local',
      paymentMethod: 'cash',
      total: 360,
    });

    expect(message).toContain('1. 1x Promo Pareja ($360)');
    expect(message).toContain(
      '• Elige 2 rollos (Frescos o Empanizados): 1x California Roll, 1x Ebi Roll'
    );
    expect(message).toContain(
      '• Elige 2 bebidas naturales (500 ml): 1x Horchata, 1x Jamaica'
    );
  });

  it('constructs valid wa.me URL with country code 52', () => {
    const url = buildWhatsAppUrl({
      countryCode: '52',
      phone: '5500000000',
      message: 'Hola Hachidori',
    });
    expect(url).toBe('https://wa.me/525500000000?text=Hola%20Hachidori');
  });
});
