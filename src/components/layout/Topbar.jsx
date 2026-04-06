import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '@/store/useStore'
import { Button } from '@/components/ui'

const PAGE_TITLES = {
  '/':             { title: 'Dashboard',             emoji: '▦' },
  '/transactions': { title: 'Transactions',          emoji: '≡' },
  '/insights':     { title: 'Insights',              emoji: '⚡' },
  '/budget':       { title: 'Budget Planner',        emoji: '◎' },
  '/goals':        { title: 'Goals & Forecast',      emoji: '◈' },
  '/score':        { title: 'Financial Health Score', emoji: '◉' },
  '/ai':           { title: 'AI Assistant',          emoji: '✦' },
}

const THEMES = [
  { id: 'dark',   icon: '🌙', label: 'Dark',   desc: 'Deep navy' },
  { id: 'light',  icon: '☀️', label: 'Light',  desc: 'Clean white' },
  { id: 'custom', icon: '✦',  label: 'Royal',  desc: 'Purple royal' },
]

export default function Topbar({ currentPath }) {
  const { role, addTransaction, addToast, toggleSidebar, sidebarOpen, theme, setTheme } = useStore()
  const [exportOpen, setExportOpen] = useState(false)
  const [themeOpen, setThemeOpen]   = useState(false)
  const [notifOpen, setNotifOpen]   = useState(false)
  const [searchVal, setSearchVal]   = useState('')
  const navigate = useNavigate()

  const page = PAGE_TITLES[currentPath] || { title: 'FinVault', emoji: '▦' }
  const currentTheme = THEMES.find(t => t.id === theme) || THEMES[0]

  const closeAll = () => { setExportOpen(false); setThemeOpen(false); setNotifOpen(false) }

  const handleSearch = (e) => {
    setSearchVal(e.target.value)
    if (e.target.value.trim()) navigate('/transactions')
  }

  const exportCSV = () => {
    const { transactions } = useStore.getState()
    const rows = [['Date', 'Description', 'Category', 'Type', 'Amount (INR)', 'Note'], ...transactions.map(t => [t.date, t.desc, t.category, t.type, t.amount, t.note || ''])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }))
    a.download = 'finvault-transactions.csv'
    a.click()
    addToast('Transactions exported as CSV', 'success')
    closeAll()
  }

  const exportJSON = () => {
    const { transactions, budgets, goals } = useStore.getState()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ transactions, budgets, goals }, null, 2)], { type: 'application/json' }))
    a.download = 'finvault-data.json'
    a.click()
    addToast('Data exported as JSON', 'success')
    closeAll()
  }

  const notifications = [
    { icon: '⚠️', title: 'Food & Dining over budget', body: 'You\'ve spent ₹3,080 of ₹5,000', time: '2h ago', color: '#F43F5E' },
    { icon: '✅', title: 'Salary credited ₹85,000',   body: 'Monthly salary received',          time: '1d ago', color: '#10B981' },
    { icon: '📈', title: 'NIFTY SIP returned 8.5%',   body: 'Portfolio performing well',       time: '2d ago', color: '#F59E0B' },
  ]

  return (
    <header style={{
      height: 'var(--topbar-height)',
      background: 'var(--bg-glass)',
      borderBottom: '1px solid var(--border-subtle)',
      position: 'sticky', top: 0, zIndex: 90,
      display: 'flex', alignItems: 'center', padding: '0 22px', gap: 14,
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      transition: 'background 0.35s ease',
    }}>
      {/* Sidebar toggle */}
      <button
        onClick={toggleSidebar}
        style={{
          width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--text-muted)',
          flexShrink: 0, transition: 'var(--transition)', fontSize: 11,
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'var(--accent-cyan-dim)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'var(--bg-elevated)' }}
      >
        {sidebarOpen ? '◀' : '▶'}
      </button>

      {/* Page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <span style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'var(--accent-primary-dim)',
          border: '1px solid var(--border-accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, color: 'var(--accent-cyan)', flexShrink: 0,
        }}>{page.emoji}</span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text-primary)', letterSpacing: '-0.4px', whiteSpace: 'nowrap' }}>
          {page.title}
        </span>
      </div>

      {/* Search */}
      <div style={{ flex: 1, maxWidth: 380, position: 'relative', marginLeft: 8 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 12, pointerEvents: 'none' }}>⌕</span>
        <input
          value={searchVal}
          onChange={handleSearch}
          placeholder="Search transactions, categories..."
          style={{
            width: '100%', background: 'var(--bg-elevated)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)', padding: '7px 14px 7px 32px',
            fontSize: 12, color: 'var(--text-primary)', transition: 'var(--transition)',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--border-accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-primary-dim)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--border-default)'; e.target.style.boxShadow = '' }}
        />
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7 }}>

        {/* Theme */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setThemeOpen(o => !o); setExportOpen(false); setNotifOpen(false) }}
            style={{
              height: 34, padding: '0 12px', borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
              display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer',
              color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-mono)',
              transition: 'var(--transition)', whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent-cyan)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
          >
            <span style={{ fontSize: 14 }}>{currentTheme.icon}</span>
            <span style={{ fontSize: 11 }}>{currentTheme.label}</span>
            <span style={{ fontSize: 9, opacity: 0.5 }}>▾</span>
          </button>
          {themeOpen && (
            <Dropdown style={{ width: 200 }}>
              <div style={{ padding: '10px 14px 6px', fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Select Theme</div>
              {THEMES.map(t => (
                <div
                  key={t.id}
                  onClick={() => { setTheme(t.id); closeAll(); addToast(`Switched to ${t.label} theme`, 'success') }}
                  style={{
                    padding: '10px 14px', fontSize: 13, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 11,
                    color: theme === t.id ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    background: theme === t.id ? 'var(--accent-cyan-dim)' : 'transparent',
                    transition: 'var(--transition)', borderBottom: '1px solid var(--border-subtle)',
                  }}
                  onMouseEnter={e => { if (theme !== t.id) e.currentTarget.style.background = 'var(--bg-hover)' }}
                  onMouseLeave={e => { if (theme !== t.id) e.currentTarget.style.background = 'transparent' }}
                >
                  <span style={{ fontSize: 18 }}>{t.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.label}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{t.desc}</div>
                  </div>
                  {theme === t.id && <span style={{ color: 'var(--accent-cyan)', fontSize: 13 }}>✓</span>}
                </div>
              ))}
            </Dropdown>
          )}
        </div>

        {/* Export */}
        <div style={{ position: 'relative' }}>
          <IconBtn onClick={() => { setThemeOpen(false); setNotifOpen(false); setExportOpen(o => !o) }} title="Export Data" active={exportOpen}>⬇</IconBtn>
          {exportOpen && (
            <Dropdown style={{ minWidth: 185 }}>
              {[
                { icon: '📄', label: 'Export CSV',  fn: exportCSV },
                { icon: '⚙️', label: 'Export JSON', fn: exportJSON },
                { icon: '🖨️', label: 'Print Report', fn: () => { window.print(); closeAll() } },
              ].map(({ icon, label, fn }) => (
                <div key={label} onClick={fn}
                  style={{ padding: '11px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 9, color: 'var(--text-secondary)', transition: 'var(--transition)', borderBottom: '1px solid var(--border-subtle)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  <span style={{ fontSize: 15 }}>{icon}</span>
                  {label}
                </div>
              ))}
            </Dropdown>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <IconBtn onClick={() => { setThemeOpen(false); setExportOpen(false); setNotifOpen(o => !o) }} title="Notifications" active={notifOpen}>🔔</IconBtn>
            <div style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-rose)', border: '2px solid var(--bg-surface)', animation: 'glow-ring 2s ease infinite' }} />
          </div>
          {notifOpen && (
            <Dropdown style={{ width: 300, right: 0 }}>
              <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>Notifications</span>
                <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent-rose)', background: 'var(--accent-rose-dim)', padding: '2px 8px', borderRadius: 10, border: '1px solid rgba(244,63,94,0.25)' }}>{notifications.length} new</span>
              </div>
              {notifications.map((n, i) => (
                <div key={i}
                  style={{ padding: '13px 16px', display: 'flex', gap: 12, alignItems: 'flex-start', borderBottom: i < notifications.length-1 ? '1px solid var(--border-subtle)' : 'none', cursor: 'pointer', transition: 'var(--transition)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: n.color + '18', border: `1px solid ${n.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>{n.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>{n.body}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>{n.time}</div>
                  </div>
                </div>
              ))}
              <div style={{ padding: '10px 16px', textAlign: 'center' }}>
                <button onClick={() => setNotifOpen(false)} style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', cursor: 'pointer', background: 'none', border: 'none' }}>Mark all as read →</button>
              </div>
            </Dropdown>
          )}
        </div>

        {/* Role badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '5px 11px',
          background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)', fontSize: 11, fontFamily: 'var(--font-mono)',
        }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: role === 'Admin' ? '#10B981' : role === 'Viewer' ? '#F59E0B' : '#22D3EE', boxShadow: `0 0 8px ${role === 'Admin' ? '#10B981' : role === 'Viewer' ? '#F59E0B' : '#22D3EE'}` }} />
          <span style={{ color: 'var(--text-secondary)' }}>{role}</span>
        </div>

        {/* Avatar */}
        <div
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-cyan))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 11,
            color: '#040A14', cursor: 'pointer',
            border: '2px solid var(--border-accent)',
            flexShrink: 0, transition: 'var(--transition-bounce)',
            boxShadow: '0 4px 16px var(--accent-primary-dim)',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 24px var(--accent-primary-dim)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px var(--accent-primary-dim)' }}
        >AD</div>
      </div>

      {(exportOpen || themeOpen || notifOpen) && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100 }} onClick={closeAll} />
      )}
    </header>
  )
}

function IconBtn({ children, onClick, title, active }) {
  return (
    <button onClick={onClick} title={title}
      style={{
        width: 34, height: 34, borderRadius: 'var(--radius-md)',
        background: active ? 'var(--accent-cyan-dim)' : 'var(--bg-elevated)',
        border: `1px solid ${active ? 'var(--border-accent)' : 'var(--border-default)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', color: active ? 'var(--accent-cyan)' : 'var(--text-muted)',
        fontSize: 14, transition: 'var(--transition)', position: 'relative', zIndex: 101,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent-cyan)'; e.currentTarget.style.background = 'var(--accent-cyan-dim)' }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = active ? 'var(--border-accent)' : 'var(--border-default)'
        e.currentTarget.style.color = active ? 'var(--accent-cyan)' : 'var(--text-muted)'
        e.currentTarget.style.background = active ? 'var(--accent-cyan-dim)' : 'var(--bg-elevated)'
      }}
    >
      {children}
    </button>
  )
}

function Dropdown({ children, style = {} }) {
  return (
    <div style={{
      position: 'absolute', right: 0, top: 'calc(100% + 10px)',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden', zIndex: 200,
      boxShadow: 'var(--shadow-lg)',
      animation: 'scale-in 0.16s cubic-bezier(0.4,0,0.2,1)',
      backdropFilter: 'blur(20px)',
      ...style,
    }}>
      {children}
    </div>
  )
}
