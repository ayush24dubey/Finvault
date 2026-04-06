import { useEffect, useRef } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import useStore from '@/store/useStore'
import { Card, CardHeader, ProgressBar, SectionHeader } from '@/components/ui'
import { GRID_STYLE, AXIS_STYLE, TOOLTIP_STYLE } from '@/utils/format'
import { SCORE_HISTORY } from '@/data/mockData'

function GaugeCanvas({ score }) {
  const ref = useRef()
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 220, 120)
    const cx = 110, cy = 110, r = 90
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI)
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.stroke()
    const pct = (score - 300) / 550
    const grad = ctx.createLinearGradient(cx - r, 0, cx + r, 0)
    grad.addColorStop(0, '#F43F5E'); grad.addColorStop(0.5, '#F59E0B'); grad.addColorStop(1, '#10B981')
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + pct * Math.PI)
    ctx.lineWidth = 14; ctx.strokeStyle = grad; ctx.lineCap = 'round'; ctx.stroke()
    const angle = Math.PI + pct * Math.PI
    ctx.beginPath(); ctx.arc(cx + (r - 7) * Math.cos(angle), cy + (r - 7) * Math.sin(angle), 5, 0, 2 * Math.PI)
    ctx.fillStyle = '#fff'; ctx.fill()
    ctx.font = '10px monospace'; ctx.fillStyle = '#4A6080'; ctx.textAlign = 'center'
    ctx.fillText('300', cx - r + 8, cy + 18); ctx.fillText('850', cx + r - 8, cy + 18)
  }, [score])
  return <canvas ref={ref} width={220} height={120} />
}

export default function Score() {
  const { getStats, getCategoryTotals, budgets } = useStore()
  const stats = getStats()
  const catExpense = getCategoryTotals('expense')
  const overCount = Object.entries(budgets).filter(([cat, { limit }]) => (catExpense[cat] || 0) > limit).length
  const score = Math.min(850, Math.max(400, Math.round(700 + stats.savingsRate * 1.8 + stats.income / 600 - overCount * 15)))
  const grade = score >= 750 ? 'Excellent' : score >= 700 ? 'Good' : score >= 640 ? 'Fair' : 'Needs Work'
  const gradeColor = score >= 750 ? '#10B981' : score >= 700 ? '#22D3EE' : score >= 640 ? '#F59E0B' : '#F43F5E'

  const breakdown = [
    { label: 'Savings Rate',       score: Math.min(100, Math.round(stats.savingsRate * 2.5)), color: '#10B981', icon: '💰' },
    { label: 'Budget Adherence',   score: Math.round((1 - overCount / Math.max(1, Object.keys(budgets).length)) * 100), color: '#22D3EE', icon: '🎯' },
    { label: 'Income Stability',   score: 84, color: '#F59E0B', icon: '📊' },
    { label: 'Debt Management',    score: 91, color: '#8B5CF6', icon: '🛡️' },
    { label: 'Emergency Fund',     score: 74, color: '#EC4899', icon: '⛑️' },
    { label: 'Investment Activity', score: 88, color: '#14B8A6', icon: '📈' },
  ]
  const risks = [
    { label: 'Overspending Risk',    level: overCount > 2 ? 'High' : overCount > 0 ? 'Medium' : 'Low' },
    { label: 'Income Concentration', level: 'Medium' },
    { label: 'Liquidity Risk',       level: 'Low' },
    { label: 'Expense Volatility',   level: 'Low' },
    { label: 'Savings Shortfall',    level: stats.savingsRate < 20 ? 'High' : stats.savingsRate < 30 ? 'Medium' : 'Low' },
    { label: 'Investment Lag',       level: 'Low' },
  ]
  const riskColor = { High: '#F43F5E', Medium: '#F59E0B', Low: '#10B981' }
  const tips = [
    { icon: '💡', text: `Savings rate at ${stats.savingsRate.toFixed(1)}% — target 35%+ for Excellent tier` },
    { icon: '📊', text: 'Diversify income sources — aim for 3+ revenue streams for resilience' },
    { icon: '🛡️', text: 'Build emergency fund to 6 months expenses for full protection score' },
    { icon: '🎯', text: `${overCount} categories over budget — fix these to boost adherence score` },
    { icon: '📈', text: 'Monthly SIP investments significantly improve your investment score' },
  ]
  const scoreData = [...SCORE_HISTORY.slice(0, -1), { month: 'Apr', score }]

  return (
    <div>
      <SectionHeader title="Financial Health Score" subtitle="Your comprehensive financial wellness assessment, updated in real-time" />
      <div style={{ display:'grid', gridTemplateColumns:'300px 1fr', gap:16, marginBottom:18 }}>
        <Card style={{ display:'flex',flexDirection:'column',alignItems:'center',padding:'28px 18px' }}>
          <GaugeCanvas score={score}/>
          <div style={{ fontFamily:'var(--font-display)',fontWeight:900,fontSize:52,letterSpacing:'-3px',lineHeight:1,marginTop:4 }}>{score}</div>
          <div style={{ fontSize:10,fontFamily:'var(--font-mono)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'1.5px',marginTop:4 }}>Health Score</div>
          <div style={{ marginTop:10,padding:'4px 18px',borderRadius:20,background:gradeColor+'22',color:gradeColor,border:`1px solid ${gradeColor}44`,fontFamily:'var(--font-display)',fontWeight:700,fontSize:14 }}>{grade}</div>
          <div style={{ marginTop:20,width:'100%' }}>
            {[['750+','Excellent','#10B981'],['700–749','Very Good','#10B981'],['640–699','Good','#22D3EE'],['580–639','Fair','#F59E0B'],['< 580','Poor','#F43F5E']].map(([range,label,color]) => (
              <div key={range} style={{ display:'flex',justifyContent:'space-between',padding:'5px 0',borderBottom:'1px solid var(--border-subtle)' }}>
                <span style={{ fontSize:10,fontFamily:'var(--font-mono)',color:'var(--text-muted)' }}>{range}</span>
                <span style={{ fontSize:10,fontWeight:600,color }}>{label}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Score Breakdown"/>
          <div style={{ display:'flex',flexDirection:'column',gap:15 }}>
            {breakdown.map(({label,score:s,color,icon}) => (
              <div key={label}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6 }}>
                  <span style={{ display:'flex',alignItems:'center',gap:7,fontSize:13,fontWeight:500 }}><span style={{ fontSize:16 }}>{icon}</span>{label}</span>
                  <span style={{ fontFamily:'var(--font-mono)',fontWeight:600,fontSize:13,color }}>{Math.min(100,s)}/100</span>
                </div>
                <ProgressBar value={Math.min(100,s)} max={100} color={color} height={7}/>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card style={{ marginBottom:18 }}>
        <CardHeader title="Score History — Last 7 Months"/>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={scoreData} margin={{ top:5,right:5,bottom:0,left:0 }}>
            <CartesianGrid {...GRID_STYLE}/>
            <XAxis dataKey="month" tick={AXIS_STYLE.tick}/>
            <YAxis tick={AXIS_STYLE.tick} domain={[700,800]} width={40}/>
            <Tooltip {...TOOLTIP_STYLE} formatter={v=>[v,'Score']}/>
            <Line type="monotone" dataKey="score" stroke="#22D3EE" strokeWidth={2.5} dot={{ r:5,fill:'#22D3EE',strokeWidth:0 }}/>
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16 }}>
        <Card>
          <CardHeader title="Improvement Tips"/>
          {tips.map((t,i) => (
            <div key={i} style={{ display:'flex',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border-subtle)',fontSize:12,lineHeight:1.6 }}>
              <span style={{ fontSize:16,flexShrink:0 }}>{t.icon}</span>
              <span style={{ color:'var(--text-secondary)' }}>{t.text}</span>
            </div>
          ))}
        </Card>
        <Card>
          <CardHeader title="Risk Indicators"/>
          {risks.map(({label,level}) => (
            <div key={label} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border-subtle)' }}>
              <span style={{ fontSize:12,color:'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontSize:10,fontWeight:700,fontFamily:'var(--font-mono)',color:riskColor[level],background:riskColor[level]+'22',padding:'2px 10px',borderRadius:10,border:`1px solid ${riskColor[level]}44` }}>{level}</span>
            </div>
          ))}
          <div style={{ marginTop:14,padding:'12px 14px',borderRadius:'var(--radius-md)',background:'var(--accent-cyan-dim)',border:'1px solid var(--border-accent)' }}>
            <div style={{ fontSize:11,color:'var(--accent-cyan)',fontWeight:600,marginBottom:4 }}>Overall Assessment</div>
            <div style={{ fontSize:12,color:'var(--text-secondary)' }}>Your risk profile is <strong style={{ color:'#10B981' }}>Low–Moderate</strong>. Diversifying income and maintaining budget discipline will further reduce exposure.</div>
          </div>
        </Card>
      </div>
    </div>
  )
}
