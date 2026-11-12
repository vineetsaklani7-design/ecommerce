import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProduct, categories, featuredProducts, newArrivals } from '../data/products.js'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../utils/format.js'
import Icon from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Stars from '../components/Stars.jsx'

const slides = [
  {
    id: 'aurora',
    eyebrow: 'New season · Audio',
    title: 'Sound,',
    accent: 'perfected.',
    copy: 'Adaptive noise cancellation, a 40-hour battery and a fit you forget you are wearing. Meet the Aurora ANC.',
    price: 249,
    compareAt: 329,
    productId: 'aurora-anc-headphones',
    to: '/products/aurora-anc-headphones',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'lumen',
    eyebrow: "Editor's pick · Cameras",
    title: 'Make it',
    accent: 'timeless.',
    copy: 'A 26MP sensor, eight stops of stabilisation and 6K video — in a camera you will actually carry every day.',
    price: 899,
    compareAt: 999,
    productId: 'lumen-mirrorless',
    to: '/products/lumen-mirrorless',
    image:
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'nomad',
    eyebrow: 'Just landed · Accessories',
    title: 'Carry',
    accent: 'lighter.',
    copy: 'A weatherproof 20L daypack with a padded laptop sleeve, magnetic pockets and a place for everything.',
    price: 79,
    compareAt: 99,
    productId: 'nomad-backpack',
    to: '/products/nomad-backpack',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
  },
]

const benefits = [
  {
    icon: 'truck',
    title: 'Free shipping over $100',
    text: 'Tracked delivery in 3–5 working days, on us.',
  },
  {
    icon: 'refresh',
    title: '30-day easy returns',
    text: 'Changed your mind? Send it back, no questions.',
  },
  {
    icon: 'shield',
    title: '2-year warranty',
    text: 'Every product covered against defects.',
  },
  {
    icon: 'lock',
    title: 'Secure checkout',
    text: 'Encrypted payments and buyer protection.',
  },
]

export default function Home() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const { cartCount } = useStore()

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [paused])

  const slide = slides[index]
  const slideProduct = getProduct(slide.productId)

  return (
    <div className="home">
      <section className="container hero-wrap">
        <div
          className="hero"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="hero-grain" aria-hidden="true" />
          <div className="hero-copy" key={`copy-${slide.id}`}>
            <span className="hero-eyebrow">
              <span className="eyebrow-dot" />
              {slide.eyebrow}
            </span>
            <h1>
              {slide.title}
              <br />
              <em>{slide.accent}</em>
            </h1>
            <p>{slide.copy}</p>
            <div className="hero-price">
              <span className="hero-now">{money(slide.price)}</span>
              <span className="hero-was">{money(slide.compareAt)}</span>
              <span className="hero-save">
                Save {money(slide.compareAt - slide.price)}
              </span>
            </div>
            <div className="hero-actions">
              <Link to={slide.to} className="btn btn-accent btn-lg">
                Shop now
                <Icon name="arrow-right" size={17} />
              </Link>
              <Link to="/products" className="btn btn-outline-light btn-lg">
                Browse all
              </Link>
            </div>
            <div className="hero-trust">
              <Stars value={4.8} size={15} />
              <span>4.8 average from 12,400+ verified reviews</span>
            </div>
          </div>

          <div className="hero-visual" key={`visual-${slide.id}`}>
            <div className="hero-frame">
              <img src={slide.image} alt={slideProduct?.name || slide.title} />
            </div>
            <div className="hero-float hero-float-rating">
              <Stars value={slideProduct?.rating || 4.8} size={13} />
              <strong>{slideProduct?.rating || 4.8}</strong>
              <span>Loved by 20k+</span>
            </div>
            <Link to={slide.to} className="hero-float hero-float-product">
              <img src={slide.image} alt="" />
              <span>
                <small>Featured</small>
                <strong>{slideProduct?.name.split(' ').slice(0, 3).join(' ')}</strong>
              </span>
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>

          <div className="hero-controls">
            <div className="hero-dots">
              {slides.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero-dot ${dotIndex === index ? 'active' : ''}`}
                  onClick={() => setIndex(dotIndex)}
                  aria-label={`Go to slide ${dotIndex + 1}`}
                  aria-current={dotIndex === index}
                />
              ))}
            </div>
            <div className="hero-arrows">
              <button
                type="button"
                className="hero-arrow"
                onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
                aria-label="Previous slide"
              >
                <Icon name="chevron-left" size={17} />
              </button>
              <button
                type="button"
                className="hero-arrow"
                onClick={() => setIndex((index + 1) % slides.length)}
                aria-label="Next slide"
              >
                <Icon name="chevron-right" size={17} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Browse the edit</span>
            <h2>Shop by category</h2>
          </div>
          <Link to="/products" className="link-arrow">
            All categories <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {categories.slice(0, 6).map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.id}`}
              className="category-card"
            >
              <div className="category-media">
                <img src={category.image} alt="" loading="lazy" />
              </div>
              <div className="category-info">
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.tagline}</p>
                </div>
                <span className="category-arrow">
                  <Icon name="arrow-right" size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Most wanted</span>
            <h2>Trending this week</h2>
          </div>
          <Link to="/products" className="link-arrow">
            View all products <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="product-grid">
          {featuredProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="promo-banner">
          <div className="promo-copy">
            <span className="eyebrow light">Mid-season sale</span>
            <h2>
              Up to 30% off
              <br />
              the good stuff.
            </h2>
            <p>
              A short edit of our most-loved pieces, marked down while stock lasts. Use code{' '}
              <strong>SAVE10</strong> at checkout for an extra 10% off.
            </p>
            <div className="promo-actions">
              <Link to="/products?sort=discount" className="btn btn-light btn-lg">
                Shop the sale
                <Icon name="arrow-right" size={17} />
              </Link>
              <span className="promo-code">
                <Icon name="tag" size={15} /> SAVE10
              </span>
            </div>
          </div>
          <div className="promo-visual">
            <div className="promo-img promo-img-a">
              <img
                src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80"
                alt="Field Canvas Jacket"
              />
            </div>
            <div className="promo-img promo-img-b">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"
                alt="Stride Runner Sneakers"
              />
            </div>
            <span className="promo-sticker">-30%</span>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Fresh in</span>
            <h2>New arrivals</h2>
          </div>
          <Link to="/products?sort=newest" className="link-arrow">
            See what&apos;s new <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="product-grid">
          {newArrivals.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="benefit-strip">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="benefit">
              <span className="benefit-icon">
                <Icon name={benefit.icon} size={21} />
              </span>
              <div>
                <h4>{benefit.title}</h4>
                <p>{benefit.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {cartCount > 0 && (
        <Link to="/cart" className="floating-cart-cta">
          <Icon name="cart" size={18} />
          <span>
            {cartCount} {cartCount === 1 ? 'item' : 'items'} in cart
          </span>
          <strong>View cart</strong>
          <Icon name="arrow-right" size={16} />
        </Link>
      )}
    </div>
  )
}
