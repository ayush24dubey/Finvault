import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import useStore from '@/store/useStore'
import { Card, CardHeader, SectionHeader } from '@/components/ui'
import { fmt, fmtFull, GRID_STYLE, AXIS_STYLE, TOOLTIP_STYLE } from '@/utils/format'
import { MONTHLY_CASHFLOW, CATEGORY_META } from '@/data/mockData'

const MONTHLY_COMPARE = [
  { month: 'Jan', income: 28200, expense: 22100, net: 6100 },
  { month: 'Feb', income: 30100, expense: 23800, net: 6300 },
  { month: 'Mar', income: 31400, expense: 24900, net: 6500 },
  { month: 'Apr', income: 12450, expense: 7830,  net: 4620 },
]

export default function Insights() {
  const { getStats, getCategoryTotals, transactions, budgets } = useStore()
  const stats = getStats()
  const catExpense = getCategoryTotals('expense')
  const catIncome  = getCategoryTotals('income')

  const top3Expense = Object.entries(catExpense).sort((a, b) => b[1] - a[1]).slice(0, 3)
  const top3Income  = Object.entries(catIncome).sort((a, b) => b[1] - a[1]).slice(0, 2)
  const overBudget  = Object.entries(budgets).filter(([cat, { limit }]) => (catExpense[cat] || 0) > limit).length
  const onTrack     = Object.keys(budgets).length - overBudget

  const cards = [
    { icon: '🔥', headline: `Top Spend: ${top3Expense[0]?.[0] || 'N/A'}`, metric: fmtFull(top3Expense[0]?.[1] || 0), body: `Your biggest expense this month. Reducing by 15% could free up ${fmtFull((top3Expense[0]?.[1] || 0) * 0.15)} monthly.`, color: '#F43F5E' },
    { icon: '💡', headline: 'Savings Potential', metric: `${fmtFull(stats.expense * 0.12)}/mo`, body: `Based on spending patterns, 12% reduction in discretionary spend could yield extra savings.`, color: '#22D3EE' },
    { icon: '📊', headline: 'Income Diversity', metric: `${top3Income.length} sources`, body: `${top3Income.map(([k]) => k).join(' & ')} are your main income channels. Consider adding 1 more stream.`, color: '#F59E0B' },
    { icon: '🎯', headline: 'Budget Adherence', metric: `${onTrack}/${Object.keys(budgets).length} on track`, body: `You're within budget for ${onTrack} categories this month. Excellent financial discipline!`, color: '#10B981' },
    { icon: '🚨', headline: 'Over-budget Alert', metric: `${overBudget} categories`, body: overBudget > 0 ? `${Object.entries(budgets).filter(([cat, { limit }]) => (catExpense[cat] || 0) > limit).map(([c]) => c).join(', ')} exceeded limits.` : 'All categories are within budget this month!', color: overBudget > 0 ? '#F43F5E' : '#10B981' },
    { icon: '📈', headline: 'Monthly Surplus', metric: fmtFull(stats.income - stats.expense), body: `Net surplus this month. Allocating 60% to investments could add ${fmtFull((stats.income - stats.expense) * 0.6)} to your portfolio.`, color: '#10B981' },
  ]

  // Velocity chart — daily spend
  const velocityData = Array.from({ length: 10 }, (_, i) => ({
    day: `Apr ${i + 1}`,
    spend: [245, 0, 32, 88, 67, 120, 185, 98, 65, 42][i] || 0,
  }))

  // Category trend
  const catTrendData = ['Jan', 'Feb', 'Mar', 'Apr'].map((month, i) => ({
    month,
    'Food & Dining': [280, 310, 295, catExpense['Food & Dining'] || 0][i],
    'Transportation': [150, 170, 165, catExpense['Transportation'] || 0][i],
    'Entertainment': [220, 195, 210, catExpense['Entertainment'] || 0][i],
    'Shopping': [380, 290, 340, catExpense['Shopping'] || 0][i],
  }))

  return (
    <div>
      <SectionHeader title="Financial Insights" subtitle="Smart analysis of your spending patterns and financial health" />

      {/* Insight Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 22 }}>
        {cards.map((c, i) => (
          <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 18, animation: `fadeInUp 0.4s ease ${i * 0.05}s both`, cursor: 'default', transition: 'transform 0.2s, border-color 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'var(--border-default)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--border-subtle)' }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: c.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12 }}>{c.icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4, lineHeight: 1.3 }}>{c.headline}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 20, color: c.color, margin: '8px 0 6px' }}>{c.metric}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{c.body}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
        <Card>
          <CardHeader title="Monthly Comparison" />
          <div style={{ display: 'flex', gap: 14, marginBottom: 12 }}>
            {[['Income', '#10B981'], ['Expense', '#F43F5E'], ['Net', '#22D3EE']].map(([l, c]) => (
              <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                <span style={{ width: 9, height: 9, background: c, borderRadius: 2 }} />{l}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={MONTHLY_COMPARE}>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={AXIS_STYLE.tick} />
              <YAxis tick={AXIS_STYLE.tick} tickFormatter={fmt} width={72} />
              <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)} />
              <Bar dataKey="income" fill="#10B981CC" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#F43F5ECC" radius={[4, 4, 0, 0]} />
              <Bar dataKey="net" fill="#22D3EECC" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Category Trend — Top 4" />
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={catTrendData}>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={AXIS_STYLE.tick} />
              <YAxis tick={AXIS_STYLE.tick} tickFormatter={v => `$${v}`} width={55} />
              <Tooltip {...TOOLTIP_STYLE} formatter={v => fmtFull(v)} />
              {['Food & Dining', 'Transportation', 'Entertainment', 'Shopping'].map(cat => (
                <Line key={cat} type="monotone" dataKey={cat} stroke={CATEGORY_META[cat]?.color} strokeWidth={2} dot={{ r: 3, fill: CATEGORY_META[cat]?.color }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Velocity */}
      <Card>
        <CardHeader title="Daily Spending Velocity — April">
          <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>Red = over ₹15,000/day</span>
        </CardHeader>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={velocityData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid {...GRID_STYLE} vertical={false} />
            <XAxis dataKey="day" tick={AXIS_STYLE.tick} />
            <YAxis tick={AXIS_STYLE.tick} tickFormatter={v => `$${v}`} width={48} />
            <Tooltip {...TOOLTIP_STYLE} formatter={v => [fmtFull(v), 'Daily Spend']} />
            <Bar dataKey="spend" radius={[4, 4, 0, 0]}
              label={false}
              fill="#22D3EE99"
              shape={({ x, y, width, height, value }) => (
                <rect x={x} y={y} width={width} height={height} fill={value > 150 ? '#F43F5EAA' : '#22D3EE88'} rx={4} />
              )}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
