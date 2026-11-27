/**
 * Formatea una cantidad numérica como precio legible con separadores.
 * @param {number} amount
 * @param {string} symbol
 * @returns {string}
 */
export function formatPrice(amount, symbol = '$') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${symbol}0`;
  const hasDecimals = Math.abs(num % 1) > 0.001;
  const formatted = num.toLocaleString('es-MX', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  });
  return `${symbol}${formatted}`;
}

/**
 * Calcula el cambio o faltante cuando el cliente paga en efectivo.
 * @param {number} total
 * @param {string|number} cashGivenInput
 * @returns {{ hasValue: boolean, isValid: boolean, cashGiven: number, change: number, shortfall: number }}
 */
export function calculateChange(total, cashGivenInput) {
  const raw = String(cashGivenInput ?? '').trim();
  if (!raw) {
    return {
      hasValue: false,
      isValid: true,
      cashGiven: 0,
      change: 0,
      shortfall: 0,
    };
  }

  const cashGiven = Number(raw);
  if (!Number.isFinite(cashGiven) || cashGiven < 0) {
    return {
      hasValue: true,
      isValid: false,
      cashGiven: 0,
      change: 0,
      shortfall: total,
    };
  }

  const diff = Number((cashGiven - total).toFixed(2));
  if (diff < 0) {
    return {
      hasValue: true,
      isValid: false,
      cashGiven,
      change: 0,
      shortfall: Math.abs(diff),
    };
  }

  return {
    hasValue: true,
    isValid: true,
    cashGiven,
    change: diff,
    shortfall: 0,
  };
}
