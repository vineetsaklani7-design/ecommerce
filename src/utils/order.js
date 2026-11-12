export const ORDER_STEPS = [
  { key: 'Processing', label: 'Order placed', note: 'We have received your order.' },
  { key: 'Packed', label: 'Packed', note: 'Your items are packed and ready.' },
  { key: 'Shipped', label: 'Shipped', note: 'Your parcel is on its way.' },
  { key: 'Delivered', label: 'Delivered', note: 'Enjoy your order.' },
]

export const STATUS_FLOW = ORDER_STEPS.map((step) => step.key)

export function statusIndex(status) {
  const index = STATUS_FLOW.indexOf(status)
  return index === -1 ? 0 : index
}

export function statusClass(status) {
  return `status-pill status-${String(status).toLowerCase().replace(/\s+/g, '-')}`
}
