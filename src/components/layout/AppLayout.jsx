import { useLocation } from 'react-router-dom'
import useStore from '@/store/useStore'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout({ children }) {
  const { sidebarOpen } = useStore()
  const { pathname } = useLocation()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)', transition: 'background 0.35s ease' }}>
      {/* Ambient background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', width: 600, height: 400, borderRadius: '50%', background: 'var(--accent-primary-glow)', filter: 'blur(100px)', transform: 'translateX(-50%)', pointerEvents: 'none', zIndex: 0, opacity: 0.6 }} />

      <Sidebar />
      <div style={{
        flex: 1,
        marginLeft: sidebarOpen ? 'var(--sidebar-width)' : 0,
        transition: 'margin-left 0.25s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column', minHeight: '100vh',
        position: 'relative', zIndex: 1,
      }}>
        <Topbar currentPath={pathname} />
        <main style={{ flex: 1, padding: '28px 28px 0', overflowX: 'hidden' }}>
          {children}
        </main>
        <footer style={{
          padding: '18px 28px', marginTop: 32,
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          transition: 'background 0.35s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent-cyan)', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: '0.3px' }}>
              Designed & Developed by{' '}
              <span style={{ background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontWeight: 700 }}>
                Ayush Dubey
              </span>
            </span>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent-violet)', animation: 'pulse 2s 0.6s infinite' }} />
          </div>
          <div style={{ textAlign: 'center', fontSize: 10, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            FinVault v2.1 · Personal Finance OS · {new Date().getFullYear()}
          </div>
        </footer>
      </div>
    </div>
  )
}
