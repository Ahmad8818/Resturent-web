/** Display a server quote or a saved receipt without applying an exchange rate. */
export function formatOrderMoney(amount: number | undefined, currency?: string): string {
  if (amount === undefined || !Number.isFinite(amount)) return '—';
  const code = currency?.trim().toUpperCase();
  if (!code || !/^[A-Z]{3}$/.test(code)) return `${amount} (currency unrecorded)`;
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: code,
    currencyDisplay: 'code',
  }).format(amount);
}
