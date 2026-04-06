import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import useStore from '@/store/useStore'
import { fmt } from '@/utils/format'

const NAV_ITEMS = [
  { to: '/',             label: 'Dashboard',        icon: '▦',  section: 'Overview',  desc: 'Financial overview' },
  { to: '/transactions', label: 'Transactions',     icon: '≡',  section: 'Finance',   desc: 'All activity' },
  { to: '/insights',     label: 'Insights',         icon: '⚡', section: 'Finance',   desc: 'Analytics' },
  { to: '/budget',       label: 'Budget',           icon: '◎',  section: 'Finance',   desc: 'Spending limits' },
  { to: '/goals',        label: 'Goals & Forecast', icon: '◈',  section: 'Advanced',  desc: 'Future planning' },
  { to: '/score',        label: 'Health Score',     icon: '◉',  section: 'Advanced',  desc: 'Wellness report' },
  { to: '/ai',           label: 'AI Assistant',     icon: '✦',  section: 'Advanced',  desc: 'Smart advice', badge: 'AI' },
]

const ROLE_CONFIG = {
  Admin:   { color: '#10B981', label: 'Full Access', bg: 'rgba(16,185,129,0.12)' },
  Viewer:  { color: '#F59E0B', label: 'Read Only',   bg: 'rgba(245,158,11,0.12)' },
  Analyst: { color: '#22D3EE', label: 'No Edit',     bg: 'rgba(34,211,238,0.12)' },
}

export default function Sidebar() {
  const { role, setRole, sidebarOpen, getStats } = useStore()
  const [roleOpen, setRoleOpen] = useState(false)
  const location = useLocation()
  const stats = getStats()
  const sections = [...new Set(NAV_ITEMS.map(n => n.section))]
  const netWorth = 8432000 + stats.net

  if (!sidebarOpen) return null

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--border-subtle)',
      position: 'fixed', top: 0, left: 0, height: '100vh',
      display: 'flex', flexDirection: 'column',
      zIndex: 100, overflowY: 'auto',
      transition: 'background 0.35s ease',
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 18px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13,
            color: '#040A14', letterSpacing: '-0.5px', flexShrink: 0,
            boxShadow: '0 4px 20px var(--accent-primary-dim), inset 0 1px 0 rgba(255,255,255,0.25)',
          }}>FV</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 19, color: 'var(--text-primary)', letterSpacing: '-0.8px', lineHeight: 1.1 }}>FinVault</div>
            <div style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase', marginTop: 1 }}>Personal Finance OS</div>
          </div>
        </div>

        {/* Net Worth Card */}
        <div style={{
          padding: '14px 14px',
          background: 'var(--bg-elevated)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -10, right: -10, width: 60, height: 60, borderRadius: '50%', background: 'var(--accent-cyan)', opacity: 0.08, filter: 'blur(16px)' }} />
          <div style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 5 }}>Net Worth</div>
          <div style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20,
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--text-primary))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text', letterSpacing: '-0.5px', lineHeight: 1,
          }}>
            {fmt(netWorth)}
          </div>
          <div style={{ fontSize: 10, color: 'var(--accent-emerald)', marginTop: 5, display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--font-mono)' }}>
            <span style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--accent-emerald-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>▲</span>
            4.2% vs last month
          </div>
          {/* Mini sparkline */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, marginTop: 10, height: 18 }}>
            {[65, 68, 72, 70, 76, 80, 82, 79, 84, 83, 87, 88].map((v, i) => (
              <div key={i} style={{ flex: 1, background: 'var(--accent-cyan)', opacity: 0.4 + (i / 12) * 0.6, borderRadius: '1px 1px 0 0', height: `${(v / 88) * 100}%`, minHeight: 2 }} />
            ))}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 10px' }}>
        {sections.map(section => (
          <div key={section}>
            <div style={{
              fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-faint)',
              textTransform: 'uppercase', letterSpacing: '1.8px',
              padding: '16px 8px 6px', fontWeight: 600,
            }}>
              {section}
            </div>
            {NAV_ITEMS.filter(n => n.section === section).map(item => {
              const isActive = item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to)
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 11px',
                    borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    textDecoration: 'none', marginBottom: 2, position: 'relative',
                    border: `1px solid ${isActive ? 'var(--border-accent)' : 'transparent'}`,
                    background: isActive ? 'var(--accent-cyan-dim)' : 'transparent',
                    color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    transition: 'var(--transition)', fontSize: 13, fontWeight: 500,
                  }}
                  onMouseEnter={e => {
                    if (!isActive) { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--border-subtle)' }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'transparent' }
                  }}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div style={{
                      position: 'absolute', left: -10, top: '50%', transform: 'translateY(-50%)',
                      width: 3, height: 22, background: 'var(--accent-cyan)',
                      borderRadius: '0 3px 3px 0',
                      boxShadow: '0 0 10px var(--accent-cyan-glow)',
                    }} />
                  )}
                  <span style={{
                    fontSize: 15, lineHeight: 1,
                    opacity: isActive ? 1 : 0.6,
                    transition: 'var(--transition)',
                    filter: isActive ? `drop-shadow(0 0 4px var(--accent-cyan))` : 'none',
                  }}>{item.icon}</span>
                  <span style={{ flex: 1, fontFamily: 'var(--font-body)' }}>{item.label}</span>
                  {item.badge && (
                    <span style={{
                      fontSize: 9, fontFamily: 'var(--font-mono)',
                      background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))',
                      color: '#040A14', fontWeight: 700,
                      padding: '2px 7px', borderRadius: 10,
                      animation: isActive ? 'none' : 'pulse 3s infinite',
                    }}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Role Switcher */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid var(--border-subtle)' }}>
        <div
          onClick={() => setRoleOpen(o => !o)}
          style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)', padding: '11px 13px',
            cursor: 'pointer', transition: 'var(--transition)',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.background = 'var(--bg-hover)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.background = 'var(--bg-elevated)' }}
        >
          <div style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 7 }}>Active Role</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{
              width: 24, height: 24, borderRadius: 6,
              background: ROLE_CONFIG[role]?.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: ROLE_CONFIG[role]?.color, boxShadow: `0 0 6px ${ROLE_CONFIG[role]?.color}` }} />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>{role}</span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: 11, transition: 'transform 0.2s', transform: roleOpen ? 'rotate(180deg)' : 'none' }}>▾</span>
          </div>
        </div>

        {roleOpen && (
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)', marginTop: 6, overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)', animation: 'scale-in 0.15s ease',
          }}>
            {['Admin', 'Viewer', 'Analyst'].map(r => (
              <div
                key={r}
                onClick={() => { setRole(r); setRoleOpen(false) }}
                style={{
                  padding: '11px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  display: 'flex', alignItems: 'center', gap: 10,
                  color: role === r ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  background: role === r ? 'var(--accent-cyan-dim)' : 'transparent',
                  transition: 'var(--transition)', borderBottom: '1px solid var(--border-subtle)',
                }}
                onMouseEnter={e => { if (role !== r) e.currentTarget.style.background = 'var(--bg-hover)' }}
                onMouseLeave={e => { if (role !== r) e.currentTarget.style.background = 'transparent' }}
              >
                <div style={{ width: 26, height: 26, borderRadius: 7, background: ROLE_CONFIG[r]?.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: ROLE_CONFIG[r]?.color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, lineHeight: 1.2 }}>{r}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{ROLE_CONFIG[r]?.label}</div>
                </div>
                {role === r && <span style={{ fontSize: 13, color: 'var(--accent-cyan)' }}>✓</span>}
              </div>
            ))}
          </div>
        )}

        {/* User chip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 13, padding: '8px 4px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-cyan))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 11,
            color: '#040A14', flexShrink: 0,
            boxShadow: '0 4px 16px var(--accent-primary-dim)',
          }}>AD</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.2px' }}>Ayush Dubey</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>dubeyayush222@gmail.com</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
