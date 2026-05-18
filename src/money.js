const MONEY_RE = /^\d+(\.\d{1,18})?$/;

export function parseUsd(value) {
  if (typeof value !== 'string' || !MONEY_RE.test(value)) {
    throw new Error(`invalid USD amount: ${value}`);
  }
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole + fraction.padEnd(18, '0'));
}

export function formatUsd(value) {
  const whole = value / 10n ** 18n;
  const fraction = String(value % (10n ** 18n)).padStart(18, '0').replace(/0+$/, '');
  return `${whole}${fraction ? `.${fraction}` : ''}`;
}
