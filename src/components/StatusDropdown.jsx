import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import styles from './StatusDropdown.module.css'

export const STATUS_CONFIG = {
  Applied:      { color: '#6B7280', bg: '#F3F4F6' },
  'Got Call':   { color: '#059669', bg: '#D1FAE5' },
  'No Response':{ color: '#DC2626', bg: '#FEE2E2' },
  Interview:    { color: '#7C3AED', bg: '#EDE9FE' },
  Offer:        { color: '#D97706', bg: '#FEF3C7' },
  Rejected:     { color: '#9CA3AF', bg: '#F9FAFB' },
}

export const STATUS_KEYS = Object.keys(STATUS_CONFIG)

export default function StatusDropdown({ current, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const cfg = STATUS_CONFIG[current] || STATUS_CONFIG['Applied']

  return (
    <div ref={ref} className={styles.wrapper}>
      <button
        className={styles.badge}
        style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.color + '44' }}
        onClick={() => !disabled && setOpen(o => !o)}
        disabled={disabled}
      >
        {current}
        <ChevronDown size={11} style={{ opacity: 0.7 }} />
      </button>

      {open && (
        <div className={styles.dropdown}>
          {STATUS_KEYS.map(key => {
            const c = STATUS_CONFIG[key]
            return (
              <div
                key={key}
                className={`${styles.option} ${key === current ? styles.active : ''}`}
                onClick={() => { onChange(key); setOpen(false) }}
              >
                <span className={styles.dot} style={{ background: c.color }} />
                <span className={styles.label}>{key}</span>
                {key === current && <Check size={13} className={styles.check} />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
