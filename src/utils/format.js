export function money(value) {
  const n = Number(value) || 0
  const decimals = Number.isInteger(n) ? 0 : 2
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n)
}

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function deliveryLabel(method) {
  return method === 'express' ? 'Express delivery (1–2 days)' : 'Standard delivery (3–5 days)'
}

export function paymentLabel(order) {
  return order?.payment || 'Card'
}
