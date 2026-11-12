import { useEffect, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icons.jsx'

export default function Toast() {
  const { toast } = useStore()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!toast) {
      setVisible(false)
      return
    }
    setVisible(true)
  }, [toast])

  if (!toast) return null

  return (
    <div className={`toast ${visible ? 'is-visible' : ''}`} role="status" aria-live="polite">
      <span className={`toast-icon ${toast.type === 'info' ? 'is-info' : ''}`}>
        <Icon name={toast.type === 'info' ? 'refresh' : 'check'} size={15} strokeWidth={2.5} />
      </span>
      <span>{toast.message}</span>
    </div>
  )
}
