import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { categories } from '../data/products.js'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icons.jsx'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop' },
  { to: '/products?sort=discount', label: 'Deals' },
  { to: '/orders', label: 'Orders' },
]

export default function Navbar() {
  const { cartCount } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [term, setTerm] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (location.pathname === '/products') {
      const q = new URLSearchParams(location.search).get('q') || ''
      setTerm(q)
    }
  }, [location.pathname, location.search])

  useEffect(() => {
    setMenuOpen(false)
    setShopOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    const onClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShopOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = term.trim()
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products')
    setMenuOpen(false)
  }

  const isDeals =
    location.pathname === '/products' &&
    new URLSearchParams(location.search).get('sort') === 'discount'
  const isShop = location.pathname.startsWith('/products') && !isDeals

  return (
    <>
      <div className="announcement">
        <div className="container announcement-inner">
          <span>
            <Icon name="truck" size={14} /> Free shipping on orders over $100
          </span>
          <span className="announcement-mid">30-day returns · 2-year warranty</span>
          <span>
            Use code <strong>SAVE10</strong> for 10% off
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo" aria-label="Quickmart home">
            QUICKMART<span className="logo-dot">.</span>
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Home
            </NavLink>
            <Link to="/products" className={`nav-link ${isShop ? 'active' : ''}`}>
              Shop
            </Link>
            <Link to="/products?sort=discount" className={`nav-link ${isDeals ? 'active' : ''}`}>
              Deals
            </Link>
            <NavLink
              to="/orders"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Orders
            </NavLink>

            <div
              className="nav-dropdown"
              ref={dropdownRef}
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
            >
              <button
                type="button"
                className="nav-link dropdown-trigger"
                aria-expanded={shopOpen}
                onClick={() => setShopOpen((v) => !v)}
              >
                Categories
                <Icon name="chevron-down" size={14} />
              </button>
              {shopOpen && (
                <div className="dropdown-panel">
                  <div className="dropdown-head">Shop by category</div>
                  <div className="dropdown-grid">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        to={`/products?category=${category.id}`}
                        className="dropdown-item"
                      >
                        <img src={category.image} alt="" />
                        <span>
                          <strong>{category.name}</strong>
                          <small>{category.tagline}</small>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link to="/products" className="dropdown-all">
                    Browse all products <Icon name="arrow-right" size={15} />
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="header-actions">
            <form className="header-search" onSubmit={submitSearch} role="search">
              <Icon name="search" size={17} />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
              />
              {term && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => {
                    setTerm('')
                    if (location.pathname === '/products') navigate('/products')
                  }}
                  aria-label="Clear search"
                >
                  <Icon name="x" size={14} />
                </button>
              )}
            </form>

            <Link to="/orders" className="icon-btn desktop-only" aria-label="Your orders">
              <Icon name="package" size={20} />
            </Link>
            <Link to="/cart" className="icon-btn cart-btn" aria-label={`Cart, ${cartCount} items`}>
              <Icon name="cart" size={20} />
              {cartCount > 0 && (
                <span className="cart-count" key={cartCount}>
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu-top">
            <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
              QUICKMART<span className="logo-dot">.</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <Icon name="x" size={22} />
            </button>
          </div>

          <form className="mobile-search" onSubmit={submitSearch} role="search">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
            />
          </form>

          <div className="mobile-links">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.to} onClick={() => setMenuOpen(false)}>
                {link.label}
                <Icon name="chevron-right" size={16} />
              </Link>
            ))}
          </div>

          <div className="mobile-cats">
            <p className="eyebrow">Categories</p>
            <div className="mobile-cat-grid">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <img src={category.image} alt="" />
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
