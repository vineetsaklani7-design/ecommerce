import { Link } from 'react-router-dom'
import Icon from './Icons.jsx'

export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const last = index === items.length - 1
        return (
          <span key={`${item.label}-${index}`} className="crumb">
            {item.to && !last ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              <span aria-current={last ? 'page' : undefined}>{item.label}</span>
            )}
            {!last && <Icon name="chevron-right" size={13} />}
          </span>
        )
      })}
    </nav>
  )
}
