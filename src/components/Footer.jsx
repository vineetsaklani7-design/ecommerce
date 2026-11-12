import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../data/products.js'
import Icon from './Icons.jsx'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const subscribe = (event) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-newsletter">
          <div>
            <p className="eyebrow light">The list</p>
            <h3>Good things, occasionally.</h3>
            <p className="footer-newsletter-copy">
              New drops, considered guides and member-only offers. No noise.
            </p>
          </div>
          {subscribed ? (
            <div className="newsletter-success">
              <Icon name="check-circle" size={22} />
              You&apos;re on the list. Watch your inbox.
            </div>
          ) : (
            <form className="newsletter-form" onSubmit={subscribe}>
              <label className="sr-only" htmlFor="newsletter-email">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <button type="submit" className="btn btn-accent">
                Subscribe
              </button>
            </form>
          )}
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo logo-light">
              QUICKMART<span className="logo-dot">.</span>
            </Link>
            <p>
              Considered tech, home and lifestyle essentials — chosen for how they look, how
              they last, and how they fit into your day.
            </p>
            <div className="footer-social">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Icon name="instagram" size={18} />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Icon name="facebook" size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <Icon name="twitter" size={17} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <Link to="/products">All products</Link>
            <Link to="/products?sort=discount">Sale</Link>
            <Link to="/products?sort=newest">New arrivals</Link>
            <Link to="/products?sort=rating">Top rated</Link>
          </div>

          <div className="footer-col">
            <h4>Categories</h4>
            {categories.slice(0, 5).map((category) => (
              <Link key={category.id} to={`/products?category=${category.id}`}>
                {category.name}
              </Link>
            ))}
          </div>

          <div className="footer-col">
            <h4>Help</h4>
            <Link to="/orders">Order status</Link>
            <Link to="/cart">Your cart</Link>
            <a href="mailto:hello@quickmart.store">Contact us</a>
            <a href="#top">Shipping &amp; returns</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Quickmart. All rights reserved.</span>
          <span className="footer-pay">
            <Icon name="lock" size={13} /> Secure checkout · Visa · Mastercard · Amex · Apple Pay
          </span>
        </div>
      </div>
    </footer>
  )
}
