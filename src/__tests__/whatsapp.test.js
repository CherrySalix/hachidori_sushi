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
    expect(buildGoogleMapsUrl(18.641422, -91.830199)).toBe(
      'https://maps.google.com/?q=18.641422,-91.830199'
    );
  });

  it('builds complete WhatsApp message for delivery with GPS, notes, and cash change', () => {
    const message = buildWhatsAppMessage({
      businessName: 'Hachidori Sushi',
      items: [
        {
          id: 'sushi-lito',
          name: 'Sushi-Lito',
          quantity: 1,
          price: 155,
          note: 'Sin picante, salsa aparte',
        },
        {
          id: 'kushiague-queso',
          name: 'Kushiague de Queso (3 pzas)',
          quantity: 2,
          price: 85,
          note: '',
        },
      ],
      generalNote: 'Alergia al ajonjolí, incluir palillos',
      customerName: 'Ana López',
      deliveryType: 'delivery',
      gpsUrl: 'https://maps.google.com/?q=18.641422,-91.830199',
      addressReference: 'Casa azul portón negro, frente al parque',
      paymentMethod: 'cash',
      cashGiven: '500',
      total: 325,
      currencySymbol: '$',
    });

    expect(message).toContain('*Nuevo pedido - Hachidori Sushi*');
    expect(message).toContain('1. 1x Sushi-Lito ($155)');
    expect(message).toContain('Nota/Alergia: Sin picante, salsa aparte');
    expect(message).toContain('2. 2x Kushiague de Queso (3 pzas) ($170)');
    expect(message).toContain('*Nota general / Alergias:* Alergia al ajonjolí, incluir palillos');
    expect(message).toContain('*Cliente:* Ana López');
    expect(message).toContain('*Modalidad:* Envío a domicilio (Mandadito)');
    expect(message).toContain('*Ubicación GPS:* https://maps.google.com/?q=18.641422,-91.830199');
    expect(message).toContain('*Referencia / Dirección:* Casa azul portón negro, frente al parque');
    expect(message).toContain('*Método de pago:* Efectivo');
    expect(message).toContain('*Paga con:* $500 (Cambio: $175)');
    expect(message).toContain('*TOTAL:* $325');
  });

  it('builds WhatsApp message for pickup with transfer payment without GPS link', () => {
    const message = buildWhatsAppMessage({
      businessName: 'Hachidori Sushi',
      items: [{ id: 'hachileta-clasica', name: 'Hachileta Clásica (2 pzas)', quantity: 1, price: 90, note: '' }],
      generalNote: '',
      customerName: 'Carlos Méndez',
      deliveryType: 'pickup',
      gpsUrl: 'https://maps.google.com/?q=18.641422,-91.830199',
      addressReference: 'Ignorar en pickup',
      paymentMethod: 'transfer',
      cashGiven: '',
      total: 90,
    });

    expect(message).toContain('*Modalidad:* Recoger en local');
    expect(message).not.toContain('Ubicación GPS');
    expect(message).toContain('*Método de pago:* Transferencia');
    expect(message).toContain('*TOTAL:* $90');
  });

  it('constructs valid wa.me URL with country code 52', () => {
    const url = buildWhatsAppUrl({
      countryCode: '52',
      phone: '9381093629',
      message: 'Hola Hachidori',
    });
    expect(url).toBe('https://wa.me/529381093629?text=Hola%20Hachidori');
  });
});
