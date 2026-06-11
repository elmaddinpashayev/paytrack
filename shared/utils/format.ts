/** Pul məbləğini Azərbaycan formatında göstərir: 1.234,56 ₼ */
export function formatMoney(amount: number | string, currency = 'AZN'): string {
  const value = typeof amount === 'string' ? Number(amount) : amount
  if (!Number.isFinite(value)) return '—'
  const formatted = new Intl.NumberFormat('az-Latn-AZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
  const symbol = currency === 'AZN' ? '₼' : currency
  return `${formatted} ${symbol}`
}

/** Tarixi qısa formatda göstərir: 11 iyun 2026 */
export function formatDate(date: Date | string, timezone = 'Asia/Baku'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('az-Latn-AZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: timezone,
  }).format(d)
}

/** Tarix və saatı göstərir: 11 iyun 2026, 14:05 */
export function formatDateTime(
  date: Date | string,
  timezone = 'Asia/Baku',
): string {
  const d = typeof date === 'string' ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat('az-Latn-AZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  }).format(d)
}
