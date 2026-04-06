import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts'
import useStore from '@/store/useStore'
import { Card, CardHeader, StatCard, Badge, Button, ProgressBar, SectionHeader } from '@/components/ui'
import { fmt, fmtFull, GRID_STYLE, AXIS_STYLE, TOOLTIP_STYLE } from '@/utils/format'
import { MONTHLY_CASHFLOW, CATEGORY_META } from '@/data/mockData'
import TransactionModal from '@/components/ui/TransactionModal'

export default function Dashboard() {
  const { transactions, budgets, role, getStats, getCategoryTotals } = useStore()
  const [txModal, setTxModal] = useState(false)
  const [showForecast, setShowForecast] = useState(true)
  const isAdmin = role === 'Admin'

  const stats = getStats()
  const catExpense = getCategoryTotals('expense')

  const chartData = showForecast ? MONTHLY_CASHFLOW : MONTHLY_CASHFLOW.filter(d => !d.forecast)
  const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  // donut
  const donutData = Object.entries(catExpense)
    .filter(([k]) => CATEGORY_META[k])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => ({ name, value, color: CATEGORY_META[name]?.color }))
  const donutTotal = donutData.reduce((s, d) => s + d.value, 0)

  // budget progress
  const budgetItems = Object.entries(budgets)
    .map(([cat, { limit }]) => ({ cat, limit, spent: catExpense[cat] || 0, pct: Math.min(130, ((catExpense[cat] || 0) / limit) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5)

  return (
    <div>
      <SectionHeader
        title="Financial Overview"
        subtitle={`Welcome back, Ayush · ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
      >
        {isAdmin && (
          <Button variant="primary" size="sm" onClick={() => setTxModal(true)} style={{ marginTop: 12 }}>
            + Add Transaction
          </Button>
        )}
      </SectionHeader>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        <StatCard label="Net Worth" value={fmt(8432000 + stats.net)} change="4.2%" changeDir="up" subtext=" vs last month" accentColor="#22D3EE" icon={<span style={{ fontSize: 16 }}>💰</span>} sparkData={[72, 75, 74, 78, 76, 80, 82, 81, 84, 83, 85, 84]} />
        <StatCard label="Total Income" value={fmt(stats.income)} change="8.1%" changeDir="up" subtext=" this month" accentColor="#10B981" icon={<span style={{ fontSize: 16 }}>⬆</span>} sparkData={[6, 7, 8, 7, 9, 8, 10, 9, 11, 10, 12, 12]} />
        <StatCard label="Total Expenses" value={fmt(stats.expense)} change="2.3%" changeDir="down" subtext=" this month" accentColor="#F43F5E" icon={<span style={{ fontSize: 16 }}>⬇</span>} sparkData={[5, 6, 7, 6, 7, 7, 8, 7, 8, 7, 8, 7]} />
        <StatCard label="Savings Rate" value={`${stats.savingsRate.toFixed(1)}%`} change="1.8%" changeDir="up" subtext=" vs goal" accentColor="#F59E0B" icon={<span style={{ fontSize: 16 }}>📊</span>} sparkData={[28, 30, 31, 29, 33, 32, 34, 35, 36, 35, 37, 37]} />
      </div>

      {/* Cash Flow + Donut */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, marginBottom: 20 }}>
        <Card>
          <CardHeader title="Cash Flow — 12 Months">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Badge color="#22D3EE">AI Forecast</Badge>
              <button onClick={() => setShowForecast(f => !f)} style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', cursor: 'pointer', background: 'none', border: 'none' }}>
                {showForecast ? 'Hide' : 'Show'} Forecast
              </button>
            </div>
          </CardHeader>
          {/* Legend */}
          <div style={{ display: 'flex', gap: 18, marginBottom: 14 }}>
            {[['Income', '#10B981'], ['Expenses', '#F43F5E'], ['Forecast', '#22D3EE', true]].map(([l, c, dashed]) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                <span style={{ width: 10, height: dashed ? 2 : 10, background: c, borderRadius: dashed ? 0 : 2, marginTop: dashed ? 4 : 0, borderTop: dashed ? `2px dashed ${c}` : 'none', display: 'inline-block' }} />
                {l}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={{ ...AXIS_STYLE.tick }} />
              <YAxis tick={{ ...AXIS_STYLE.tick }} tickFormatter={fmt} width={70} />
              <Tooltip {...TOOLTIP_STYLE} formatter={(v) => fmt(v)} />
              {showForecast && <ReferenceLine x="Apr 26" stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" label={{ value: 'Now', fill: '#4A6080', fontSize: 10 }} />}
              <Area type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} fill="url(#incGrad)" dot={false} strokeDasharray={(d) => d.forecast ? '5 4' : '0'} />
              <Area type="monotone" dataKey="expense" stroke="#F43F5E" strokeWidth={2} fill="url(#expGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Spending Breakdown" />
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={donutData} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={2} dataKey="value">
                {donutData.map((d, i) => <Cell key={i} fill={d.color + 'CC'} stroke={d.color} strokeWidth={1} />)}
              </Pie>
              <Tooltip {...TOOLTIP_STYLE} formatter={(v, name) => [fmtFull(v), name]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
            {donutData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{d.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{((d.value / donutTotal) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Transactions + Budget */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <Card>
          <CardHeader title="Recent Transactions">
            <a href="/transactions" style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textDecoration: 'none' }}>View all →</a>
          </CardHeader>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: 13 }}>No transactions yet</div>
          ) : recent.map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: (CATEGORY_META[t.category]?.color || '#22D3EE') + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                {CATEGORY_META[t.category]?.icon || '💳'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.desc}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{t.date} · {t.category}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 12, color: t.type === 'income' ? 'var(--accent-emerald)' : 'var(--accent-rose)', flexShrink: 0 }}>
                {t.type === 'income' ? '+' : '-'}{fmtFull(t.amount)}
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <CardHeader title="Budget vs Actual" />
          {budgetItems.map(({ cat, limit, spent, pct }) => {
            const over = spent > limit
            const color = over ? '#F43F5E' : CATEGORY_META[cat]?.color || '#22D3EE'
            return (
              <div key={cat} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500 }}>
                    <span>{CATEGORY_META[cat]?.icon}</span>{cat}
                  </span>
                  <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: over ? 'var(--accent-rose)' : 'var(--text-muted)' }}>
                    {fmt(spent)} / {fmt(limit)}
                  </span>
                </div>
                <ProgressBar value={pct} max={130} color={color} height={5} />
              </div>
            )
          })}
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card>
        <CardHeader title="Transaction Activity — 2026">
          <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>Darker = higher activity</span>
        </CardHeader>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 8 }}>
          {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => {
            const intensity = i < 4 ? [0.6, 0.7, 0.85, 1][i] : 0.1 + Math.random() * 0.2
            return (
              <div key={m} style={{ textAlign: 'center' }}>
                <div style={{ height: 36, borderRadius: 5, background: `rgba(34,211,238,${intensity})`, marginBottom: 5, cursor: 'pointer', transition: 'transform 0.15s', title: m }} onMouseEnter={e => (e.currentTarget.style.transform = 'scaleY(1.08)')} onMouseLeave={e => (e.currentTarget.style.transform = '')} />
                <div style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{m}</div>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Less
          {[0.12, 0.28, 0.44, 0.62, 0.85].map((o, i) => (
            <div key={i} style={{ width: 13, height: 13, borderRadius: 3, background: `rgba(34,211,238,${o})` }} />
          ))}
          More
        </div>
      </Card>

      <TransactionModal open={txModal} onClose={() => setTxModal(false)} />
    </div>
  )
}
