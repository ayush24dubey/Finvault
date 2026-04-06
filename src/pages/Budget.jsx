import { useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import useStore from '@/store/useStore'
import { Card, CardHeader, Button, Modal, ModalFooter, ProgressBar, SectionHeader } from '@/components/ui'
import { fmt, fmtFull, TOOLTIP_STYLE } from '@/utils/format'
import { CATEGORY_META } from '@/data/mockData'

export default function Budget() {
  const { budgets, updateBudget, getCategoryTotals, addToast, role } = useStore()
  const isAdmin = role === 'Admin'
  const catExpense = getCategoryTotals('expense')

  const [budgetModal, setBudgetModal] = useState(false)
  const [draftBudgets, setDraftBudgets] = useState({})

  const openEdit = () => {
    setDraftBudgets(Object.fromEntries(Object.entries(budgets).map(([k, v]) => [k, v.limit])))
    setBudgetModal(true)
  }
  const saveBudgets = () => {
    Object.entries(draftBudgets).forEach(([cat, limit]) => updateBudget(cat, parseFloat(limit) || 0))
    setBudgetModal(false)
    addToast('Budgets saved', 'success')
  }

  const items = Object.entries(budgets).map(([cat, { limit }]) => {
    const spent = catExpense[cat] || 0
    const pct = (spent / limit) * 100
    const remaining = limit - spent
    const over = spent > limit
    return { cat, limit, spent, pct, remaining, over }
  })

  const radarData = items.map(({ cat, pct }) => ({ category: cat.split(' ')[0], usage: Math.min(130, pct), budget: 100 }))

  const overspent = items.filter(i => i.over)
  const warning   = items.filter(i => !i.over && i.pct >= 80)
  const healthy   = items.filter(i => i.pct < 80)

  const totalBudget = items.reduce((s, i) => s + i.limit, 0)
  const totalSpent  = items.reduce((s, i) => s + i.spent, 0)

  return (
    <div>
      <SectionHeader title="Budget Planner" subtitle="Track spending limits and stay on top of your finances">
        {isAdmin && <Button variant="primary" size="sm" onClick={openEdit} style={{ marginTop: 12 }}>Edit Budgets</Button>}
      </SectionHeader>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Budget', value: fmt(totalBudget), color: 'var(--accent-cyan)' },
          { label: 'Total Spent', value: fmt(totalSpent), color: 'var(--accent-amber)' },
          { label: 'Remaining', value: fmt(totalBudget - totalSpent), color: totalBudget > totalSpent ? 'var(--accent-emerald)' : 'var(--accent-rose)' },
          { label: 'Categories', value: `${healthy.length} healthy · ${overspent.length} over`, color: overspent.length > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
            <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 5 }}>{label}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15, color }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, marginBottom: 18 }}>
        {/* Detail list */}
        <Card>
          <CardHeader title="Category Budgets" />
          {items.sort((a, b) => b.pct - a.pct).map(({ cat, limit, spent, pct, remaining, over }) => {
            const color = over ? '#F43F5E' : pct >= 80 ? '#F59E0B' : CATEGORY_META[cat]?.color || '#22D3EE'
            return (
              <div key={cat} style={{ paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>{CATEGORY_META[cat]?.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{cat}</span>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: over ? 'var(--accent-rose)' : 'var(--text-muted)' }}>
                        {fmtFull(spent)} / {fmt(limit)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      <span>{pct.toFixed(0)}% used</span>
                      <span style={{ color: over ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                        {over ? `⚠ Over by ${fmtFull(Math.abs(remaining))}` : `✓ ${fmtFull(remaining)} left`}
                      </span>
                    </div>
                  </div>
                </div>
                <ProgressBar value={Math.min(130, pct)} max={130} color={color} height={6} />
              </div>
            )
          })}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Radar */}
          <Card>
            <CardHeader title="Budget Radar" />
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.07)" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#4A6080', fontSize: 10 }} />
                <Radar name="Budget" dataKey="budget" stroke="rgba(34,211,238,0.6)" fill="rgba(34,211,238,0.05)" strokeWidth={1.5} />
                <Radar name="Actual" dataKey="usage" stroke="rgba(244,63,94,0.8)" fill="rgba(244,63,94,0.1)" strokeWidth={1.5} />
                <Tooltip {...TOOLTIP_STYLE} formatter={v => [`${v.toFixed(0)}%`]} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader title="Alerts" />
            {overspent.length === 0 && warning.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--accent-emerald)', fontSize: 13 }}>✅ All budgets healthy!</div>
            ) : (
              <>
                {overspent.map(({ cat, spent, limit }) => (
                  <div key={cat} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--accent-rose-dim)', border: '1px solid rgba(244,63,94,0.2)', marginBottom: 8 }}>
                    <span style={{ fontSize: 18 }}>🚨</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-rose)' }}>{cat}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Over by {fmtFull(spent - limit)}</div>
                    </div>
                  </div>
                ))}
                {warning.map(({ cat, pct }) => (
                  <div key={cat} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--accent-amber-dim)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: 8 }}>
                    <span style={{ fontSize: 18 }}>⚠️</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-amber)' }}>{cat}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{pct.toFixed(0)}% used</div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={budgetModal} onClose={() => setBudgetModal(false)} title="Edit Monthly Budgets">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {Object.entries(draftBudgets).map(([cat, val]) => (
            <div key={cat}>
              <label style={{ display: 'block', fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 5 }}>
                {CATEGORY_META[cat]?.icon} {cat}
              </label>
              <input
                type="number" value={val} step={50} min={0}
                onChange={e => setDraftBudgets(d => ({ ...d, [cat]: e.target.value }))}
                style={{ width: '100%', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '8px 12px', fontSize: 13, color: 'var(--text-primary)' }}
              />
            </div>
          ))}
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setBudgetModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveBudgets}>Save Budgets</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
