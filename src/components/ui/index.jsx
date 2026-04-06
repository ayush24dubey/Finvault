import { useEffect, useRef } from 'react'
import useStore from '@/store/useStore'

/* ── Card ─────────────────────────────────────────── */
export function Card({ children, className = '', style = {}, glow = false, ...rest }) {
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '22px',
        position: 'relative',
        overflow: 'hidden',
        animation: 'fadeInUp 0.38s cubic-bezier(0.4,0,0.2,1) both',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease',
        boxShadow: 'var(--shadow-card)',
        ...(glow ? { boxShadow: 'var(--shadow-card), 0 0 30px var(--accent-primary-glow)' } : {}),
        ...style,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--border-default)'
        e.currentTarget.style.boxShadow = 'var(--shadow-card), 0 8px 40px rgba(0,0,0,0.3)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
        e.currentTarget.style.boxShadow = 'var(--shadow-card)'
      }}
      className={className}
      {...rest}
    >
      {/* Subtle top highlight */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)', pointerEvents: 'none' }} />
      {children}
    </div>
  )
}

export function CardHeader({ title, action, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        fontWeight: 600,
      }}>
        {title}
      </span>
      {action || children}
    </div>
  )
}

/* ── Badge ────────────────────────────────────────── */
export function Badge({ children, color = '#22D3EE', style = {} }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 20,
      fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 600,
      background: color + '1A', color, border: `1px solid ${color}33`,
      letterSpacing: '0.3px',
      ...style,
    }}>
      {children}
    </span>
  )
}

/* ── Button ───────────────────────────────────────── */
export function Button({ children, variant = 'ghost', size = 'md', onClick, disabled, style = {}, className = '' }) {
  const sizes = {
    sm: { padding: '5px 13px', fontSize: 11, height: 30 },
    md: { padding: '8px 18px', fontSize: 12, height: 36 },
    lg: { padding: '11px 24px', fontSize: 14, height: 44 },
  }
  const variants = {
    primary: {
      background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))',
      color: '#040A14',
      border: 'none',
      boxShadow: '0 4px 20px var(--accent-primary-dim)',
      fontWeight: 700,
    },
    ghost: {
      background: 'var(--bg-elevated)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-default)',
    },
    danger: {
      background: 'var(--accent-rose-dim)',
      color: 'var(--accent-rose)',
      border: '1px solid rgba(244,63,94,0.25)',
    },
    success: {
      background: 'var(--accent-emerald-dim)',
      color: 'var(--accent-emerald)',
      border: '1px solid rgba(16,185,129,0.25)',
    },
    amber: {
      background: 'var(--accent-amber-dim)',
      color: 'var(--accent-amber)',
      border: '1px solid rgba(245,158,11,0.25)',
    },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        borderRadius: 'var(--radius-md)', cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'var(--font-display)', fontWeight: 600,
        transition: 'var(--transition-bounce)', opacity: disabled ? 0.45 : 1,
        whiteSpace: 'nowrap', letterSpacing: '0.2px',
        ...sizes[size], ...variants[variant], ...style,
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.filter = 'brightness(1.1)' } }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.filter = '' }}
      onMouseDown={e => { if (!disabled) e.currentTarget.style.transform = 'scale(0.97)' }}
      onMouseUp={e => { if (!disabled) e.currentTarget.style.transform = 'translateY(-1px)' }}
      className={className}
    >
      {children}
    </button>
  )
}

/* ── Input ────────────────────────────────────────── */
export function Input({ label, type = 'text', value, onChange, placeholder, ...rest }) {
  return (
    <div>
      {label && (
        <label style={{
          display: 'block', fontSize: 10, fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)', textTransform: 'uppercase',
          letterSpacing: '1.2px', marginBottom: 7, fontWeight: 600,
        }}>{label}</label>
      )}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{
          width: '100%', background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)', padding: '9px 14px',
          fontSize: 13, color: 'var(--text-primary)', transition: 'var(--transition)',
        }}
        onFocus={e => { e.target.style.borderColor = 'var(--border-accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-primary-dim)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--border-default)'; e.target.style.boxShadow = '' }}
        {...rest}
      />
    </div>
  )
}

export function Select({ label, value, onChange, children, ...rest }) {
  return (
    <div>
      {label && (
        <label style={{
          display: 'block', fontSize: 10, fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)', textTransform: 'uppercase',
          letterSpacing: '1.2px', marginBottom: 7, fontWeight: 600,
        }}>{label}</label>
      )}
      <select
        value={value} onChange={onChange}
        style={{
          width: '100%', background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)', padding: '9px 14px',
          fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer',
          transition: 'var(--transition)',
        }}
        onFocus={e => { e.target.style.borderColor = 'var(--border-accent)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--border-default)' }}
        {...rest}
      >
        {children}
      </select>
    </div>
  )
}

/* ── Modal ────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, maxWidth = 500 }) {
  const overlayRef = useRef()
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    if (open) { document.addEventListener('keydown', handler); document.body.style.overflow = 'hidden' }
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose() }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(10px)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20, animation: 'fadeIn 0.18s ease',
      }}
    >
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-xl)',
        padding: 28, width: '100%', maxWidth,
        maxHeight: '90vh', overflowY: 'auto',
        animation: 'fadeInUp 0.22s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, var(--accent-primary-dim), transparent)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: 8,
              background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
              cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'var(--transition)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-rose-dim)'; e.currentTarget.style.color = 'var(--accent-rose)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-muted)' }}
          >✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ModalFooter({ children }) {
  return (
    <div style={{
      display: 'flex', gap: 10, justifyContent: 'flex-end',
      marginTop: 24, paddingTop: 20,
      borderTop: '1px solid var(--border-subtle)',
    }}>
      {children}
    </div>
  )
}

/* ── Toast ────────────────────────────────────────── */
export function Toaster() {
  const { toasts, removeToast } = useStore()
  useEffect(() => {
    toasts.forEach(t => {
      const timer = setTimeout(() => removeToast(t.id), 3500)
      return () => clearTimeout(timer)
    })
  }, [toasts, removeToast])

  const configs = {
    success: { icon: '✓', border: 'var(--accent-emerald-glow)', color: 'var(--accent-emerald)', bg: 'var(--accent-emerald-dim)' },
    error:   { icon: '✕', border: 'var(--accent-rose-glow)', color: 'var(--accent-rose)', bg: 'var(--accent-rose-dim)' },
    info:    { icon: '·', border: 'var(--accent-cyan-glow)', color: 'var(--accent-cyan)', bg: 'var(--accent-cyan-dim)' },
    warn:    { icon: '!', border: 'var(--accent-amber-glow)', color: 'var(--accent-amber)', bg: 'var(--accent-amber-dim)' },
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 2000, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {toasts.map(t => {
        const c = configs[t.type] || configs.info
        return (
          <div key={t.id} onClick={() => removeToast(t.id)} style={{
            background: 'var(--bg-elevated)',
            border: `1px solid ${c.color}44`,
            borderLeft: `3px solid ${c.color}`,
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
            fontSize: 12, fontWeight: 500,
            minWidth: 260, cursor: 'pointer',
            animation: 'slideRight 0.3s cubic-bezier(0.4,0,0.2,1)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            backdropFilter: 'blur(12px)',
          }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{c.icon}</div>
            <span style={{ color: 'var(--text-primary)', flex: 1 }}>{t.msg}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>✕</span>
          </div>
        )
      })}
    </div>
  )
}

/* ── EmptyState ───────────────────────────────────── */
export function EmptyState({ icon = '📊', title = 'No data', subtitle = '', action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 28, margin: '0 auto 16px',
        animation: 'float 4s ease infinite',
      }}>{icon}</div>
      <div style={{ fontSize: 15, marginBottom: 6, color: 'var(--text-secondary)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, marginBottom: 18, color: 'var(--text-muted)' }}>{subtitle}</div>}
      {action}
    </div>
  )
}

/* ── ProgressBar ──────────────────────────────────── */
export function ProgressBar({ value, max = 100, color = 'var(--accent-cyan)', height = 6, animated = true }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div style={{ height, background: 'var(--bg-elevated)', borderRadius: height, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
      <div style={{
        height: '100%', width: `${pct}%`,
        background: color,
        borderRadius: height,
        transition: animated ? 'width 1.1s cubic-bezier(0.4,0,0.2,1)' : 'none',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)', animation: 'shimmer 2s linear infinite', backgroundSize: '200% 100%' }} />
      </div>
    </div>
  )
}

/* ── Sparkline ────────────────────────────────────── */
export function Sparkline({ data, color }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 28 }}>
      {data.map((v, i) => (
        <div key={i} style={{
          flex: 1, borderRadius: '2px 2px 0 0',
          background: `linear-gradient(to top, ${color}CC, ${color}55)`,
          height: `${Math.max(15, ((v - min) / (max - min || 1)) * 100)}%`,
          transition: 'height 0.6s cubic-bezier(0.4,0,0.2,1)',
          transitionDelay: `${i * 0.04}s`,
          minHeight: 3,
        }} />
      ))}
    </div>
  )
}

/* ── StatCard ─────────────────────────────────────── */
export function StatCard({ label, value, change, changeDir, subtext, icon, accentColor, sparkData, style = {} }) {
  const isUp = changeDir === 'up'
  return (
    <Card style={{ animationDelay: '0ms', ...style }}>
      {/* Gradient blob */}
      <div style={{ position: 'absolute', top: -20, right: -20, width: 90, height: 90, borderRadius: '50%', background: accentColor, opacity: 0.08, filter: 'blur(20px)', pointerEvents: 'none' }} />
      {/* Top accent line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${accentColor}55, transparent)`, borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: accentColor + '18',
          border: `1px solid ${accentColor}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
          boxShadow: `0 4px 16px ${accentColor}20`,
        }}>
          {icon}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '3px 8px', borderRadius: 20,
          background: isUp ? 'var(--accent-emerald-dim)' : 'var(--accent-rose-dim)',
          fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700,
          color: isUp ? 'var(--accent-emerald)' : 'var(--accent-rose)',
        }}>
          {isUp ? '↑' : '↓'} {change}
        </div>
      </div>

      <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, color: 'var(--text-primary)', letterSpacing: '-1px', lineHeight: 1, animation: 'count-up 0.5s ease both' }}>{value}</div>
      <div style={{ marginTop: 6, fontSize: 10.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{subtext}</div>

      {sparkData && (
        <div style={{ marginTop: 14 }}>
          <Sparkline data={sparkData} color={accentColor} />
        </div>
      )}
    </Card>
  )
}

/* ── SectionHeader ────────────────────────────────── */
export function SectionHeader({ title, subtitle, children }) {
  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28,
            color: 'var(--text-primary)', letterSpacing: '-0.8px', lineHeight: 1.15,
            background: 'linear-gradient(135deg, var(--text-primary) 60%, var(--accent-cyan))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>{title}</h1>
          {subtitle && (
            <p style={{ color: 'var(--text-muted)', fontSize: 12.5, marginTop: 5, fontFamily: 'var(--font-mono)', letterSpacing: '0.2px' }}>
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
