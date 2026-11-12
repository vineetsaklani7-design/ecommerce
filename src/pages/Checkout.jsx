import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { sampleAddress } from '../data/products.js'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../utils/format.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'

const ADDRESS_KEY = 'quickmart.address.v1'

const countries = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
  'Germany',
  'France',
  'India',
  'Singapore',
]

function loadAddress() {
  try {
    const raw = localStorage.getItem(ADDRESS_KEY)
    return raw ? { ...sampleAddress, ...JSON.parse(raw) } : sampleAddress
  } catch {
    return sampleAddress
  }
}

const onlyDigits = (value) => value.replace(/\D/g, '')

export default function Checkout() {
  const navigate = useNavigate()
  const { cartDetailed, getTotals, promo, applyPromo, removePromo, placeOrder } = useStore()
  const [address, setAddress] = useState(loadAddress)
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState('card')
  const [card, setCard] = useState({
    number: '4242 4242 4242 4242',
    name: 'Alex Morgan',
    expiry: '12/30',
    cvc: '123',
  })
  const [errors, setErrors] = useState({})
  const [promoInput, setPromoInput] = useState('')
  const [promoError, setPromoError] = useState('')

  const totals = getTotals(delivery)

  const estimated = new Date()
  estimated.setDate(estimated.getDate() + (delivery === 'express' ? 2 : 5))
  const estimatedLabel = estimated.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  if (cartDetailed.length === 0) {
    return (
      <div className="container page">
        <EmptyState
          icon="cart"
          title="Nothing to check out yet"
          text="Add a product to your cart and it will be waiting here for you."
          actionLabel="Browse products"
          actionTo="/products"
        />
      </div>
    )
  }

  const setField = (key, value) => {
    setAddress((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const validate = () => {
    const next = {}
    if (!address.fullName.trim()) next.fullName = 'Enter your full name.'
    if (!/^\S+@\S+\.\S+$/.test(address.email.trim())) next.email = 'Enter a valid email address.'
    if (onlyDigits(address.phone).length < 7) next.phone = 'Enter a valid phone number.'
    if (!address.address1.trim()) next.address1 = 'Enter your street address.'
    if (!address.city.trim()) next.city = 'Enter your city.'
    if (!address.state.trim()) next.state = 'Enter your state or region.'
    if (address.zip.trim().length < 4) next.zip = 'Enter a valid postal code.'
    if (!address.country) next.country = 'Select a country.'

    if (payment === 'card') {
      if (onlyDigits(card.number).length < 15) next.cardNumber = 'Enter a valid card number.'
      if (!card.name.trim()) next.cardName = 'Enter the name on the card.'
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) next.expiry = 'Use MM/YY.'
      if (onlyDigits(card.cvc).length < 3) next.cvc = 'Enter the 3–4 digit CVC.'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) {
      const first = Object.keys(next)[0]
      document.getElementById(`field-${first}`)?.focus()
      return false
    }
    return true
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return

    try {
      localStorage.setItem(ADDRESS_KEY, JSON.stringify(address))
    } catch {
      /* non-blocking */
    }

    const order = placeOrder({
      address,
      delivery,
      payment,
      cardLast4: onlyDigits(card.number).slice(-4),
    })
    navigate(`/orders/${order.id}`, { state: { justPlaced: true } })
  }

  const applyCode = (event) => {
    event.preventDefault()
    const result = applyPromo(promoInput)
    if (!result.ok) setPromoError(result.message)
    else {
      setPromoError('')
      setPromoInput('')
    }
  }

  return (
    <div className="container page checkout-page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />

      <div className="checkout-steps">
        <Link to="/cart" className="checkout-step is-done">
          <span className="step-num">
            <Icon name="check" size={13} strokeWidth={3} />
          </span>
          <span>
            <small>Step 1</small>
            <strong>Cart</strong>
          </span>
        </Link>
        <span className="step-line" />
        <div className="checkout-step is-active">
          <span className="step-num">2</span>
          <span>
            <small>Step 2</small>
            <strong>Checkout</strong>
          </span>
        </div>
        <span className="step-line" />
        <div className="checkout-step">
          <span className="step-num">3</span>
          <span>
            <small>Step 3</small>
            <strong>Confirmation</strong>
          </span>
        </div>
      </div>

      <div className="page-head checkout-head">
        <div>
          <span className="eyebrow">One last step</span>
          <h1>Checkout</h1>
          <p className="page-sub">
            Your details are saved locally on this device. This is a demo store — no payment is
            processed.
          </p>
        </div>
      </div>

      <form className="checkout-layout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          <section className="form-card">
            <div className="form-card-head">
              <span className="form-card-icon">
                <Icon name="user" size={18} />
              </span>
              <div>
                <h2>Contact details</h2>
                <p>We will send your order confirmation here.</p>
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="field-fullName">Full name</label>
                <input
                  id="field-fullName"
                  type="text"
                  value={address.fullName}
                  onChange={(event) => setField('fullName', event.target.value)}
                  className={errors.fullName ? 'has-error' : ''}
                  autoComplete="name"
                  placeholder="Alex Morgan"
                />
                {errors.fullName && <span className="field-error">{errors.fullName}</span>}
              </div>
              <div className="field">
                <label htmlFor="field-email">Email address</label>
                <input
                  id="field-email"
                  type="email"
                  value={address.email}
                  onChange={(event) => setField('email', event.target.value)}
                  className={errors.email ? 'has-error' : ''}
                  autoComplete="email"
                  placeholder="you@example.com"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="field-phone">Phone number</label>
              <input
                id="field-phone"
                type="tel"
                value={address.phone}
                onChange={(event) => setField('phone', event.target.value)}
                className={errors.phone ? 'has-error' : ''}
                autoComplete="tel"
                placeholder="+1 (555) 000-0000"
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </section>

          <section className="form-card">
            <div className="form-card-head">
              <span className="form-card-icon">
                <Icon name="map-pin" size={18} />
              </span>
              <div>
                <h2>Shipping address</h2>
                <p>Prefilled with demo details — edit anything you like.</p>
              </div>
            </div>
            <div className="field">
              <label htmlFor="field-address1">Street address</label>
              <input
                id="field-address1"
                type="text"
                value={address.address1}
                onChange={(event) => setField('address1', event.target.value)}
                className={errors.address1 ? 'has-error' : ''}
                autoComplete="address-line1"
                placeholder="2140 Maple Avenue"
              />
              {errors.address1 && <span className="field-error">{errors.address1}</span>}
            </div>
            <div className="field">
              <label htmlFor="field-address2">
                Apartment, suite, etc. <span className="optional">(optional)</span>
              </label>
              <input
                id="field-address2"
                type="text"
                value={address.address2}
                onChange={(event) => setField('address2', event.target.value)}
                autoComplete="address-line2"
                placeholder="Apt 5B"
              />
            </div>
            <div className="field-row field-row-3">
              <div className="field">
                <label htmlFor="field-city">City</label>
                <input
                  id="field-city"
                  type="text"
                  value={address.city}
                  onChange={(event) => setField('city', event.target.value)}
                  className={errors.city ? 'has-error' : ''}
                  autoComplete="address-level2"
                />
                {errors.city && <span className="field-error">{errors.city}</span>}
              </div>
              <div className="field">
                <label htmlFor="field-state">State / Region</label>
                <input
                  id="field-state"
                  type="text"
                  value={address.state}
                  onChange={(event) => setField('state', event.target.value)}
                  className={errors.state ? 'has-error' : ''}
                  autoComplete="address-level1"
                />
                {errors.state && <span className="field-error">{errors.state}</span>}
              </div>
              <div className="field">
                <label htmlFor="field-zip">Postal code</label>
                <input
                  id="field-zip"
                  type="text"
                  value={address.zip}
                  onChange={(event) => setField('zip', event.target.value)}
                  className={errors.zip ? 'has-error' : ''}
                  autoComplete="postal-code"
                />
                {errors.zip && <span className="field-error">{errors.zip}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="field-country">Country</label>
              <div className="select-wrap">
                <select
                  id="field-country"
                  value={address.country}
                  onChange={(event) => setField('country', event.target.value)}
                  className={errors.country ? 'has-error' : ''}
                  autoComplete="country-name"
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                <Icon name="chevron-down" size={15} />
              </div>
              {errors.country && <span className="field-error">{errors.country}</span>}
            </div>
          </section>

          <section className="form-card">
            <div className="form-card-head">
              <span className="form-card-icon">
                <Icon name="truck" size={18} />
              </span>
              <div>
                <h2>Delivery method</h2>
                <p>Choose how quickly you want it.</p>
              </div>
            </div>
            <div className="option-list">
              <label className={`option-card ${delivery === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="standard"
                  checked={delivery === 'standard'}
                  onChange={() => setDelivery('standard')}
                />
                <span className="option-radio" />
                <span className="option-body">
                  <strong>Standard delivery</strong>
                  <small>3–5 business days · Arrives by {estimatedLabel}</small>
                </span>
                <span className="option-price">
                  {getTotals('standard').shipping === 0
                    ? 'Free'
                    : money(getTotals('standard').shipping)}
                </span>
              </label>
              <label className={`option-card ${delivery === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="delivery"
                  value="express"
                  checked={delivery === 'express'}
                  onChange={() => setDelivery('express')}
                />
                <span className="option-radio" />
                <span className="option-body">
                  <strong>Express delivery</strong>
                  <small>1–2 business days · Priority dispatch</small>
                </span>
                <span className="option-price">{money(12.95)}</span>
              </label>
            </div>
          </section>

          <section className="form-card">
            <div className="form-card-head">
              <span className="form-card-icon">
                <Icon name="credit-card" size={18} />
              </span>
              <div>
                <h2>Payment</h2>
                <p>All transactions are encrypted. This demo does not charge a card.</p>
              </div>
            </div>
            <div className="option-list">
              <label className={`option-card ${payment === 'card' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={payment === 'card'}
                  onChange={() => setPayment('card')}
                />
                <span className="option-radio" />
                <span className="option-body">
                  <strong>Credit / debit card</strong>
                  <small>Visa, Mastercard, American Express</small>
                </span>
                <span className="card-brands">
                  <span>VISA</span>
                  <span>MC</span>
                </span>
              </label>

              {payment === 'card' && (
                <div className="card-fields">
                  <div className="field">
                    <label htmlFor="field-cardNumber">Card number</label>
                    <div className="input-icon">
                      <Icon name="credit-card" size={17} />
                      <input
                        id="field-cardNumber"
                        type="text"
                        inputMode="numeric"
                        value={card.number}
                        onChange={(event) =>
                          setCard((prev) => ({
                            ...prev,
                            number: onlyDigits(event.target.value)
                              .slice(0, 16)
                              .replace(/(.{4})/g, '$1 ')
                              .trim(),
                          }))
                        }
                        className={errors.cardNumber ? 'has-error' : ''}
                        autoComplete="cc-number"
                      />
                    </div>
                    {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="field-cardName">Name on card</label>
                    <input
                      id="field-cardName"
                      type="text"
                      value={card.name}
                      onChange={(event) => setCard((prev) => ({ ...prev, name: event.target.value }))}
                      className={errors.cardName ? 'has-error' : ''}
                      autoComplete="cc-name"
                    />
                    {errors.cardName && <span className="field-error">{errors.cardName}</span>}
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="field-expiry">Expiry date</label>
                      <input
                        id="field-expiry"
                        type="text"
                        inputMode="numeric"
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={(event) => {
                          const digits = onlyDigits(event.target.value).slice(0, 4)
                          const formatted =
                            digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
                          setCard((prev) => ({ ...prev, expiry: formatted }))
                        }}
                        className={errors.expiry ? 'has-error' : ''}
                        autoComplete="cc-exp"
                      />
                      {errors.expiry && <span className="field-error">{errors.expiry}</span>}
                    </div>
                    <div className="field">
                      <label htmlFor="field-cvc">CVC</label>
                      <input
                        id="field-cvc"
                        type="text"
                        inputMode="numeric"
                        placeholder="123"
                        value={card.cvc}
                        onChange={(event) =>
                          setCard((prev) => ({
                            ...prev,
                            cvc: onlyDigits(event.target.value).slice(0, 4),
                          }))
                        }
                        className={errors.cvc ? 'has-error' : ''}
                        autoComplete="cc-csc"
                      />
                      {errors.cvc && <span className="field-error">{errors.cvc}</span>}
                    </div>
                  </div>
                  <p className="demo-note">
                    <Icon name="lock" size={13} /> Demo mode: card details are prefilled and never
                    stored or sent.
                  </p>
                </div>
              )}

              <label className={`option-card ${payment === 'cod' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={payment === 'cod'}
                  onChange={() => setPayment('cod')}
                />
                <span className="option-radio" />
                <span className="option-body">
                  <strong>Cash on delivery</strong>
                  <small>Pay when your order arrives</small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside className="summary checkout-summary">
          <h2>
            Order summary
            <span>{cartDetailed.reduce((sum, item) => sum + item.qty, 0)} items</span>
          </h2>

          <div className="checkout-items">
            {cartDetailed.map((item) => (
              <div className="checkout-item" key={item.id}>
                <div className="checkout-item-media">
                  <img src={item.image} alt="" />
                  <span className="checkout-item-qty">{item.qty}</span>
                </div>
                <div className="checkout-item-info">
                  <strong>{item.name}</strong>
                  <span>{item.brand}</span>
                </div>
                <span className="checkout-item-price">{money(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

          {!promo ? (
            <form className="promo-form" onSubmit={applyCode}>
              <label htmlFor="checkout-promo">Promo code</label>
              <div className="promo-input">
                <input
                  id="checkout-promo"
                  type="text"
                  placeholder="Try SAVE10"
                  value={promoInput}
                  onChange={(event) => {
                    setPromoInput(event.target.value)
                    setPromoError('')
                  }}
                />
                <button type="submit" className="btn btn-light">
                  Apply
                </button>
              </div>
              {promoError && <p className="form-error">{promoError}</p>}
            </form>
          ) : (
            <div className="promo-applied">
              <Icon name="check-circle" size={17} />
              <span>
                Code <strong>{promo}</strong> applied
              </span>
              <button type="button" onClick={removePromo}>
                Remove
              </button>
            </div>
          )}

          <div className="summary-lines">
            <div>
              <span>Subtotal</span>
              <span>{money(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="is-discount">
                <span>Discount</span>
                <span>-{money(totals.discount)}</span>
              </div>
            )}
            <div>
              <span>Shipping</span>
              <span>{totals.shipping === 0 ? 'Free' : money(totals.shipping)}</span>
            </div>
            <div>
              <span>Tax (8%)</span>
              <span>{money(totals.tax)}</span>
            </div>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{money(totals.total)}</strong>
          </div>
          <p className="summary-note">
            Estimated delivery <strong>{estimatedLabel}</strong>
          </p>

          <button type="submit" className="btn btn-accent btn-lg btn-block place-order">
            <Icon name="lock" size={16} />
            Place order · {money(totals.total)}
          </button>
          <p className="summary-legal">
            By placing your order you agree to our Terms of Service and Privacy Policy.
          </p>
          <Link to="/cart" className="summary-back">
            <Icon name="arrow-left" size={15} /> Back to cart
          </Link>
        </aside>
      </form>
    </div>
  )
}
