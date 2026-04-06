import { useState } from 'react'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import useStore from '@/store/useStore'
import { Card, CardHeader, Button, Modal, ModalFooter, Input, ProgressBar, SectionHeader, Badge } from '@/components/ui'
import { fmt, fmtFull, GRID_STYLE, AXIS_STYLE, TOOLTIP_STYLE } from '@/utils/format'

const PROJECTION_MONTHS = ['Now', '3M', '6M', '9M', '12M', '18M', '24M', '36M']
const ICONS = ['🎯', '🛡️', '✈️', '💻', '📈', '🏠', '🎓', '💍', '🚗', '🏋️']
const COLORS = ['#22D3EE', '#10B981', '#F59E0B', '#8B5CF6', '#F43F5E', '#EC4899', '#6366F1', '#14B8A6']

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, getStats, addToast, role } = useStore()
  const isAdmin = role === 'Admin'
  const stats = getStats()

  const [goalModal, setGoalModal] = useState(false)
  const [editGoal, setEditGoal] = useState(null)
  const [form, setForm] = useState({ name: '', target: '', current: '', icon: '🎯', color: '#22D3EE', deadline: '', monthly: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const openAdd = () => { setEditGoal(null); setForm({ name: '', target: '', current: '', icon: '🎯', color: '#22D3EE', deadline: '', monthly: '' }); setGoalModal(true) }
  const openEdit = (g) => { setEditGoal(g); setForm({ name: g.name, target: g.target, current: g.current, icon: g.icon, color: g.color, deadline: g.deadline, monthly: g.monthly }); setGoalModal(true) }

  const saveGoal = () => {
    if (!form.name || !form.target || !form.deadline) { addToast('Fill all required fields', 'error'); return }
    const payload = { ...form, target: parseFloat(form.target), current: parseFloat(form.current) || 0, monthly: parseFloat(form.monthly) || 0 }
    if (editGoal) { updateGoal(editGoal.id, payload); addToast('Goal updated', 'success') }
    else { addGoal(payload); addToast('Goal added', 'success') }
    setGoalModal(false)
  }

  const base = 8432000
  const monthlyNet = stats.income - stats.expense
  const projData = PROJECTION_MONTHS.map((m, i) => ({
    month: m,
    optimistic:   Math.round(base + monthlyNet * i * 1.2),
    realistic:    Math.round(base + monthlyNet * i * 0.85),
    conservative: Math.round(base + monthlyNet * i * 0.5),
  }))

  const savingsHistory = [
    { month: 'Jan', rate: 28 }, { month: 'Feb', rate: 30 },
    { month: 'Mar', rate: 31 }, { month: 'Apr', rate: Math.round(stats.savingsRate) },
  ]

  return (
    <div>
      <SectionHeader title="Goals & Forecast" subtitle="Track your financial goals and visualize your future wealth trajectory">
        {isAdmin && <Button variant="primary" size="sm" onClick={openAdd} style={{ marginTop: 12 }}>+ New Goal</Button>}
      </SectionHeader>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 22 }}>
        {goals.map((g, i) => {
          const pct = Math.min(100, (g.current / g.target) * 100)
          const remaining = g.target - g.current
          const monthsLeft = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : '—'
          return (
            <Card key={g.id} style={{ animationDelay: `${i * 0.06}s` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 30 }}>{g.icon}</span>
                {isAdmin && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(g)} style={{ fontSize: 12, cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-muted)' }}>✏️</button>
                    <button onClick={() => { deleteGoal(g.id); addToast('Goal removed', 'info') }} style={{ fontSize: 12, cursor: 'pointer', background: 'none', border: 'none', color: 'var(--text-muted)' }}>🗑</button>
                  </div>
                )}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{g.name}</div>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: 12 }}>Target: {g.deadline}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: g.color, letterSpacing: '-1px', lineHeight: 1 }}>{pct.toFixed(0)}%</div>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', margin: '4px 0 12px' }}>{fmtFull(g.current)} of {fmt(g.target)}</div>
              <ProgressBar value={pct} max={100} color={g.color} height={7} />
              <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-secondary)' }}>~{monthsLeft} {typeof monthsLeft === 'number' ? 'months at current rate' : 'set monthly contribution'}</div>
            </Card>
          )
        })}
        {goals.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>🎯</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>No goals yet. Add your first goal!</div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <CardHeader title="Net Worth Projection"><Badge color="#22D3EE">AI Forecast</Badge></CardHeader>
          <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
            {[['Optimistic','#10B981'],['Realistic','#22D3EE'],['Conservative','#F59E0B']].map(([l,c]) => (
              <span key={l} style={{ display:'flex',alignItems:'center',gap:5,fontSize:11,color:'var(--text-muted)' }}><span style={{ width:9,height:9,background:c,borderRadius:2 }}/>{l}</span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={projData} margin={{ top:5, right:5, bottom:0, left:0 }}>
              <defs>
                {[['opt','#10B981'],['real','#22D3EE'],['cons','#F59E0B']].map(([id,c]) => (
                  <linearGradient key={id} id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={c} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={c} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid {...GRID_STYLE}/>
              <XAxis dataKey="month" tick={AXIS_STYLE.tick}/>
              <YAxis tick={AXIS_STYLE.tick} tickFormatter={fmt} width={75}/>
              <Tooltip {...TOOLTIP_STYLE} formatter={v => fmt(v)}/>
              <Area type="monotone" dataKey="optimistic" stroke="#10B981" strokeWidth={2} fill="url(#grad-opt)" dot={false}/>
              <Area type="monotone" dataKey="realistic" stroke="#22D3EE" strokeWidth={2} fill="url(#grad-real)" dot={false}/>
              <Area type="monotone" dataKey="conservative" stroke="#F59E0B" strokeWidth={2} fill="url(#grad-cons)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Savings Rate Timeline"/>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={savingsHistory}>
              <CartesianGrid {...GRID_STYLE}/>
              <XAxis dataKey="month" tick={AXIS_STYLE.tick}/>
              <YAxis tick={AXIS_STYLE.tick} tickFormatter={v=>`${v}%`} domain={[20,50]} width={40}/>
              <Tooltip {...TOOLTIP_STYLE} formatter={v => v!=null?[`${v}%`]:['—']}/>
              <ReferenceLine y={35} stroke="rgba(255,255,255,0.2)" strokeDasharray="5 4" label={{ value:'Goal 35%', fill:'#4A6080', fontSize:10, position:'insideTopRight' }}/>
              <Line type="monotone" dataKey="rate" stroke="#F59E0B" strokeWidth={2.5} dot={{ r:5, fill:'#F59E0B', strokeWidth:0 }}/>
            </LineChart>
          </ResponsiveContainer>
          <div style={{ marginTop:14,paddingTop:14,borderTop:'1px solid var(--border-subtle)' }}>
            <div style={{ fontSize:10,fontFamily:'var(--font-mono)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'1px',marginBottom:10 }}>Monthly Contributions</div>
            {goals.map(g => (
              <div key={g.id} style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}>
                <span style={{ fontSize:13 }}>{g.icon}</span>
                <span style={{ fontSize:12,flex:1 }}>{g.name}</span>
                <span style={{ fontFamily:'var(--font-mono)',fontSize:11,color:g.color }}>{fmtFull(g.monthly)}/mo</span>
              </div>
            ))}
            <div style={{ borderTop:'1px solid var(--border-subtle)',marginTop:8,paddingTop:8,display:'flex',justifyContent:'space-between',fontSize:12,fontWeight:600 }}>
              <span>Total committed</span>
              <span style={{ fontFamily:'var(--font-mono)',color:'var(--accent-cyan)' }}>{fmtFull(goals.reduce((s,g)=>s+(g.monthly||0),0))}/mo</span>
            </div>
          </div>
        </Card>
      </div>

      <Modal open={goalModal} onClose={() => setGoalModal(false)} title={editGoal ? 'Edit Goal' : 'New Goal'}>
        <div style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Input label="Goal Name *" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Emergency Fund"/>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Target Amount *" type="number" value={form.target} onChange={e=>set('target',e.target.value)} placeholder="50000"/>
            <Input label="Current Amount" type="number" value={form.current} onChange={e=>set('current',e.target.value)} placeholder="0"/>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Target Date *" type="month" value={form.deadline} onChange={e=>set('deadline',e.target.value)}/>
            <Input label="Monthly Contribution" type="number" value={form.monthly} onChange={e=>set('monthly',e.target.value)} placeholder="500"/>
          </div>
          <div>
            <div style={{ fontSize:10,fontFamily:'var(--font-mono)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'1px',marginBottom:8 }}>Icon</div>
            <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
              {ICONS.map(icon => (
                <button key={icon} onClick={()=>set('icon',icon)} style={{ fontSize:20,cursor:'pointer',padding:'6px 8px',borderRadius:8,border:`2px solid ${form.icon===icon?'var(--accent-cyan)':'transparent'}`,background:form.icon===icon?'var(--accent-cyan-dim)':'var(--bg-elevated)' }}>{icon}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize:10,fontFamily:'var(--font-mono)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'1px',marginBottom:8 }}>Color</div>
            <div style={{ display:'flex',gap:8 }}>
              {COLORS.map(c => (
                <button key={c} onClick={()=>set('color',c)} style={{ width:24,height:24,borderRadius:'50%',background:c,border:`3px solid ${form.color===c?'white':'transparent'}`,cursor:'pointer' }}/>
              ))}
            </div>
          </div>
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setGoalModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveGoal}>{editGoal ? 'Update Goal' : 'Add Goal'}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
