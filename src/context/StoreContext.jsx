import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { getProduct, sampleAddress } from '../data/products.js'

const CART_KEY = 'quickmart.cart.v1'
const ORDERS_KEY = 'quickmart.orders.v1'
const PROMO_KEY = 'quickmart.promo.v1'

export const PROMOS = { SAVE10: 0.1, WELCOME15: 0.15 }
export const FREE_SHIPPING_THRESHOLD = 100
export const STANDARD_SHIPPING = 6.95
export const EXPRESS_SHIPPING = 12.95
export const TAX_RATE = 0.08

const StoreContext = createContext(null)

export const round = (n) => Math.round(n * 100) / 100

export function totalsFor(items, { delivery = 'standard', promo = null } = {}) {
  const subtotal = round(items.reduce((sum, item) => sum + item.price * item.qty, 0))
  const discount = promo && PROMOS[promo] ? round(subtotal * PROMOS[promo]) : 0
  let shipping = delivery === 'express' ? EXPRESS_SHIPPING : STANDARD_SHIPPING
  if (subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0) shipping = 0
  const tax = round((subtotal - discount) * TAX_RATE)
  const total = round(subtotal - discount + shipping + tax)
  return { subtotal, discount, shipping, tax, total }
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable — app still works for this session */
  }
}

const daysAgo = (days) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

const addDays = (iso, days) => {
  const d = new Date(iso)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

const newOrderId = () =>
  `QM-${Math.floor(10000 + Math.random() * 89999)}${String(Date.now()).slice(-2)}`

function seedOrders() {
  const make = (id, days, status, lines, opts = {}) => {
    const items = lines.map(([productId, qty]) => {
      const product = getProduct(productId)
      return {
        id: product.id,
        name: product.name,
        brand: product.brand,
        image: product.image,
        price: product.price,
        qty,
      }
    })
    const createdAt = daysAgo(days)
    const delivery = opts.delivery || 'standard'
    const totals = totalsFor(items, { delivery })
    return {
      id,
      createdAt,
      estimatedDelivery: addDays(createdAt, delivery === 'express' ? 2 : 5),
      status,
      items,
      address: sampleAddress,
      delivery,
      payment: opts.payment || 'Visa ending in 4242',
      promo: null,
      ...totals,
    }
  }

  return [
    make('QM-48219', 4, 'Shipped', [
      ['tactile-mechanical-keyboard', 1],
      ['glide-wireless-mouse', 1],
    ]),
    make('QM-39104', 17, 'Delivered', [
      ['atlas-smartwatch', 1],
      ['everyday-tee', 2],
    ]),
  ]
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => read(CART_KEY, []))
  const [orders, setOrders] = useState(() => read(ORDERS_KEY, null) ?? seedOrders())
  const [promo, setPromo] = useState(() => read(PROMO_KEY, null))
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => write(CART_KEY, cart), [cart])
  useEffect(() => write(ORDERS_KEY, orders), [orders])
  useEffect(() => write(PROMO_KEY, promo), [promo])
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const notify = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current)
    setToast({ message, type, key: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  const cartDetailed = useMemo(
    () =>
      cart
        .map((line) => {
          const product = getProduct(line.id)
          if (!product) return null
          return { ...product, qty: Math.min(line.qty, product.stock) }
        })
        .filter(Boolean),
    [cart],
  )

  const cartCount = useMemo(
    () => cartDetailed.reduce((sum, item) => sum + item.qty, 0),
    [cartDetailed],
  )

  const addToCart = useCallback(
    (productId, qty = 1, { silent = false } = {}) => {
      const product = getProduct(productId)
      if (!product) return
      setCart((prev) => {
        const existing = prev.find((line) => line.id === productId)
        if (existing) {
          return prev.map((line) =>
            line.id === productId
              ? { ...line, qty: Math.min(line.qty + qty, product.stock) }
              : line,
          )
        }
        return [...prev, { id: productId, qty: Math.min(qty, product.stock) }]
      })
      if (!silent) notify(`${product.name} added to cart`)
    },
    [notify],
  )

  const updateQty = useCallback((productId, qty) => {
    const product = getProduct(productId)
    if (!product) return
    const next = Math.max(1, Math.min(Number(qty) || 1, product.stock))
    setCart((prev) =>
      prev.map((line) => (line.id === productId ? { ...line, qty: next } : line)),
    )
  }, [])

  const removeFromCart = useCallback(
    (productId) => {
      const product = getProduct(productId)
      setCart((prev) => prev.filter((line) => line.id !== productId))
      notify(`${product?.name || 'Item'} removed from cart`, 'info')
    },
    [notify],
  )

  const clearCart = useCallback(() => setCart([]), [])

  const getTotals = useCallback(
    (delivery = 'standard') => totalsFor(cartDetailed, { delivery, promo }),
    [cartDetailed, promo],
  )

  const applyPromo = useCallback(
    (code) => {
      const clean = String(code || '').trim().toUpperCase()
      if (!clean) return { ok: false, message: 'Enter a promo code first.' }
      if (!PROMOS[clean]) return { ok: false, message: 'That code is not valid.' }
      setPromo(clean)
      notify(`${clean} applied — ${Math.round(PROMOS[clean] * 100)}% off`)
      return {
        ok: true,
        message: `${clean} applied — ${Math.round(PROMOS[clean] * 100)}% off`,
      }
    },
    [notify],
  )

  const removePromo = useCallback(() => setPromo(null), [])

  const placeOrder = useCallback(
    ({ address, delivery = 'standard', payment = 'Card', cardLast4 = '4242' }) => {
      const items = cartDetailed.map(({ id, name, brand, image, price, qty }) => ({
        id,
        name,
        brand,
        image,
        price,
        qty,
      }))
      const totals = totalsFor(items, { delivery, promo })
      const createdAt = new Date().toISOString()
      const order = {
        id: newOrderId(),
        createdAt,
        estimatedDelivery: addDays(createdAt, delivery === 'express' ? 2 : 5),
        status: 'Processing',
        items,
        address,
        delivery,
        payment:
          payment === 'cod' ? 'Cash on delivery' : `Visa ending in ${cardLast4 || '4242'}`,
        promo,
        ...totals,
      }
      setOrders((prev) => [order, ...prev])
      setCart([])
      setPromo(null)
      return order
    },
    [cartDetailed, promo],
  )

  const value = useMemo(
    () => ({
      cart,
      cartDetailed,
      cartCount,
      orders,
      promo,
      toast,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      getTotals,
      applyPromo,
      removePromo,
      placeOrder,
      notify,
    }),
    [
      cart,
      cartDetailed,
      cartCount,
      orders,
      promo,
      toast,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      getTotals,
      applyPromo,
      removePromo,
      placeOrder,
      notify,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside a StoreProvider')
  return context
}
