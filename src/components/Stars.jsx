import Icon from './Icons.jsx'

export default function Stars({ value = 0, size = 14, reviews, showValue = false, className = '' }) {
  const safe = Math.max(0, Math.min(5, Number(value) || 0))
  return (
    <span className={`stars ${className}`} aria-label={`Rated ${safe} out of 5`}>
      <span className="stars-icons" aria-hidden="true">
        <span className="stars-track">
          {[0, 1, 2, 3, 4].map((i) => (
            <Icon key={i} name="star" size={size} strokeWidth={0} />
          ))}
        </span>
        <span className="stars-fill" style={{ width: `${(safe / 5) * 100}%` }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Icon key={i} name="star" size={size} strokeWidth={0} />
          ))}
        </span>
      </span>
      {showValue && <span className="stars-value">{safe.toFixed(1)}</span>}
      {typeof reviews === 'number' && (
        <span className="stars-reviews">({reviews.toLocaleString()})</span>
      )}
    </span>
  )
}
