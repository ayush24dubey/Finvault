import { useState, useRef, useEffect, useCallback } from 'react'
import useStore from '@/store/useStore'
import { Card, Button, SectionHeader, CardHeader } from '@/components/ui'
import { fmt, fmtFull } from '@/utils/format'

const QUICK_PROMPTS = [
  'Where am I overspending this month?',
  'How can I improve my savings rate?',
  'What is my biggest expense category?',
  'Am I on track to meet my goals?',
  'Give me a full financial summary',
  'How is my overall financial health?',
  'Should I increase my SIP amount?',
  'How to reduce my Housing expense?',
  'Suggest a monthly budget plan for me',
  'Which goal should I prioritize?',
  'Show me income vs expense breakdown',
  'What are my recurring expenses?',
]

// ─── Core AI Engine ────────────────────────────────────────────────────────
function analyzeFinances(store) {
  const { transactions, budgets, goals, getStats, getCategoryTotals } = store
  const stats = getStats()
  const catExp = getCategoryTotals('expense')
  const catInc = getCategoryTotals('income')
  const surplus = stats.income - stats.expense

  const topExpenses = Object.entries(catExp).sort((a, b) => b[1] - a[1])
  const topIncome   = Object.entries(catInc).sort((a, b) => b[1] - a[1])

  const overBudget = Object.entries(budgets).filter(([cat, { limit }]) => (catExp[cat] || 0) > limit)
  const nearBudget = Object.entries(budgets).filter(([cat, { limit }]) => {
    const spent = catExp[cat] || 0
    return spent <= limit && spent > limit * 0.8
  })

  const goalProgress = goals.map(g => ({
    ...g,
    pct: ((g.current / g.target) * 100),
    remaining: g.target - g.current,
    monthsLeft: g.monthly > 0 ? Math.ceil((g.target - g.current) / g.monthly) : 99,
  }))

  const recentTx = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)
  const savingsGrade =
    stats.savingsRate >= 40 ? { grade: 'Excellent', emoji: '🏆', color: '#10B981' } :
    stats.savingsRate >= 30 ? { grade: 'Great', emoji: '👍', color: '#22D3EE' } :
    stats.savingsRate >= 20 ? { grade: 'Decent', emoji: '📊', color: '#F59E0B' } :
    stats.savingsRate >= 10 ? { grade: 'Low', emoji: '⚠️', color: '#F59E0B' } :
                              { grade: 'Critical', emoji: '🚨', color: '#F43F5E' }

  return { stats, catExp, catInc, topExpenses, topIncome, surplus, overBudget, nearBudget, goalProgress, recentTx, savingsGrade, budgets, goals, transactions }
}

function generateResponse(userMsg, store) {
  const d = analyzeFinances(store)
  const q = userMsg.toLowerCase()

  // ── OVERSPENDING / BUDGET ───────────────────────────────────────────────
  if (q.match(/overspend|over budget|budget|exceed|limit/)) {
    if (d.overBudget.length === 0 && d.nearBudget.length === 0) {
      const bestCat = Object.entries(d.budgets)
        .map(([cat, { limit }]) => ({ cat, pct: ((d.catExp[cat] || 0) / limit) * 100 }))
        .sort((a, b) => a.pct - b.pct)[0]
      return `🎉 Great news — you're within budget across all ${Object.keys(d.budgets).length} categories this month!\n\nYour most disciplined category is **${bestCat?.cat}** at only ${bestCat?.pct.toFixed(0)}% of limit. That's excellent financial control.\n\n💡 Pro tip: Since you're on track, consider redirecting ₹${(d.surplus * 0.3).toLocaleString('en-IN')} of your ₹${d.surplus.toLocaleString('en-IN')} monthly surplus into your top savings goal — **${d.goalProgress[0]?.name}** needs another ₹${d.goalProgress[0]?.remaining.toLocaleString('en-IN')}.`
    }

    let msg = ''
    if (d.overBudget.length > 0) {
      const overList = d.overBudget.map(([cat, { limit }]) => {
        const spent = d.catExp[cat] || 0
        const over = spent - limit
        return `• **${cat}**: spent ₹${spent.toLocaleString('en-IN')} vs budget ₹${limit.toLocaleString('en-IN')} — **₹${over.toLocaleString('en-IN')} over** (${((spent/limit)*100).toFixed(0)}%)`
      }).join('\n')
      msg += `⚠️ You've exceeded your budget in ${d.overBudget.length} ${d.overBudget.length === 1 ? 'category' : 'categories'}:\n\n${overList}\n\n`
    }
    if (d.nearBudget.length > 0) {
      const nearList = d.nearBudget.map(([cat, { limit }]) => {
        const spent = d.catExp[cat] || 0
        return `• **${cat}**: ₹${spent.toLocaleString('en-IN')} / ₹${limit.toLocaleString('en-IN')} (${((spent/limit)*100).toFixed(0)}%)`
      }).join('\n')
      msg += `🟡 Approaching limit in ${d.nearBudget.length} ${d.nearBudget.length === 1 ? 'category' : 'categories'}:\n${nearList}\n\n`
    }
    const worstCat = d.overBudget[0]?.[0] || d.nearBudget[0]?.[0]
    const worstBudget = d.budgets[worstCat]?.limit || 0
    msg += `💡 **Action**: Cut ${worstCat} spending by 20% to save ₹${(worstBudget * 0.2).toLocaleString('en-IN')}/month — that's ₹${(worstBudget * 2.4).toLocaleString('en-IN')}/year back in your pocket.`
    return msg
  }

  // ── SAVINGS RATE ────────────────────────────────────────────────────────
  if (q.match(/saving|save more|savings rate|save money/)) {
    const annualSavings = d.surplus * 12
    const targetSurplus = d.stats.income * 0.30
    const gapToTarget = targetSurplus - d.surplus

    let advice = ''
    if (d.stats.savingsRate >= 30) {
      advice = `You're already hitting the 30% savings benchmark — keep it up! Consider routing ${fmt(d.surplus * 0.5)} into NIFTY 50 index funds for wealth creation.`
    } else {
      const cutCat = d.topExpenses[0]?.[0]
      const cutAmt = (d.topExpenses[0]?.[1] || 0) * 0.15
      advice = `To reach 30%, you need to save ₹${gapToTarget.toLocaleString('en-IN')} more/month. Try cutting **${cutCat}** by 15% (saves ₹${cutAmt.toLocaleString('en-IN')}/month) and automating your savings on salary day.`
    }

    return `💰 **Your Savings Analysis**\n\n• Current savings rate: **${d.stats.savingsRate.toFixed(1)}%** ${d.savingsGrade.emoji} (${d.savingsGrade.grade})\n• Monthly surplus: ₹${d.surplus.toLocaleString('en-IN')}\n• Annual savings potential: ₹${annualSavings.toLocaleString('en-IN')}\n• Target (30%): ₹${targetSurplus.toLocaleString('en-IN')}/month\n\n${advice}\n\n📈 At 12% CAGR, investing ₹${d.surplus.toLocaleString('en-IN')}/month for 10 years = **₹${Math.round(d.surplus * 12 * 17.5).toLocaleString('en-IN')}** in wealth!`
  }

  // ── BIGGEST EXPENSE / CATEGORY ──────────────────────────────────────────
  if (q.match(/biggest|largest|top expense|expense category|where.*money|spending on/)) {
    const top5 = d.topExpenses.slice(0, 5)
    const topList = top5.map(([cat, val], i) =>
      `${i + 1}. **${cat}** — ₹${val.toLocaleString('en-IN')} (${((val / d.stats.expense) * 100).toFixed(1)}% of expenses)`
    ).join('\n')

    const [bigCat, bigAmt] = top5[0] || []
    const budgetForBig = d.budgets[bigCat]?.limit
    const budgetNote = budgetForBig
      ? `Your budget for this is ₹${budgetForBig.toLocaleString('en-IN')} — you're at ${((bigAmt / budgetForBig) * 100).toFixed(0)}%.`
      : 'No budget set for this category yet — consider adding one.'

    return `📊 **Your Top 5 Expense Categories**\n\n${topList}\n\n**${bigCat}** is your biggest spend at ₹${bigAmt?.toLocaleString('en-IN')}. ${bigCat === 'Housing' ? 'This is a fixed cost — focus on reducing your variable categories like Food & Shopping instead.' : `A 15% cut here would save ₹${Math.round(bigAmt * 0.15).toLocaleString('en-IN')}/month.`}\n\n${budgetNote}`
  }

  // ── GOALS / ON TRACK ────────────────────────────────────────────────────
  if (q.match(/goal|on track|target|deadline|priority|prioritize/)) {
    const sorted = [...d.goalProgress].sort((a, b) => a.pct - b.pct)
    const goalList = d.goalProgress.map(g => {
      const status = g.pct >= 80 ? '✅' : g.pct >= 50 ? '🟡' : '🔴'
      return `${status} **${g.name}**: ${g.pct.toFixed(0)}% complete — ₹${g.current.toLocaleString('en-IN')} / ₹${g.target.toLocaleString('en-IN')}\n   Need ₹${g.remaining.toLocaleString('en-IN')} more · Deadline: ${g.deadline}`
    }).join('\n\n')

    const urgent = sorted[0]
    const onTrackCount = d.goalProgress.filter(g => g.pct >= 50).length

    return `🎯 **Goal Progress Report**\n\n${goalList}\n\n**${onTrackCount} of ${d.goals.length} goals** are on track (50%+ complete).\n\n💡 **Prioritize**: **${urgent?.name}** is furthest behind at ${urgent?.pct.toFixed(0)}%. With your monthly surplus of ₹${d.surplus.toLocaleString('en-IN')}, routing ₹${Math.round(d.surplus * 0.4).toLocaleString('en-IN')}/month here would complete it in ~${urgent?.monthsLeft} months.`
  }

  // ── FULL SUMMARY / OVERVIEW ─────────────────────────────────────────────
  if (q.match(/summary|overview|breakdown|snapshot|report|all/)) {
    const budgetStatus = d.overBudget.length === 0
      ? `✅ All ${Object.keys(d.budgets).length} budget categories within limits`
      : `⚠️ ${d.overBudget.length} categories over budget (${d.overBudget.map(([c]) => c).join(', ')})`

    return `📋 **Complete Financial Snapshot**\n\n**Income & Expenses**\n• Total Income: ₹${d.stats.income.toLocaleString('en-IN')}\n• Total Expenses: ₹${d.stats.expense.toLocaleString('en-IN')}\n• Net Savings: ₹${d.stats.net.toLocaleString('en-IN')}\n• Savings Rate: **${d.stats.savingsRate.toFixed(1)}%** ${d.savingsGrade.emoji}\n\n**Top Expenses**\n${d.topExpenses.slice(0, 4).map(([c, v]) => `• ${c}: ₹${v.toLocaleString('en-IN')}`).join('\n')}\n\n**Income Sources**\n${d.topIncome.slice(0, 3).map(([c, v]) => `• ${c}: ₹${v.toLocaleString('en-IN')}`).join('\n')}\n\n**Budget**: ${budgetStatus}\n\n**Goals**: ${d.goalProgress.filter(g => g.pct >= 50).length} of ${d.goals.length} on track\n\n**Overall Assessment**: ${d.savingsGrade.grade} financial health. ${d.stats.savingsRate > 25 ? 'Keep investing your surplus for long-term wealth.' : 'Focus on cutting variable expenses to boost your savings rate.'}`
  }

  // ── FINANCIAL HEALTH / SCORE ────────────────────────────────────────────
  if (q.match(/health|score|how am i|doing|assess|overall|status/)) {
    const score = Math.min(100, Math.round(
      (d.stats.savingsRate * 1.5) +
      (d.overBudget.length === 0 ? 20 : Math.max(0, 20 - d.overBudget.length * 5)) +
      (d.goalProgress.filter(g => g.pct >= 50).length / Math.max(1, d.goals.length)) * 15
    ))
    const scoreGrade = score >= 80 ? '🏆 Excellent' : score >= 65 ? '👍 Good' : score >= 50 ? '⚡ Fair' : '💪 Needs Work'

    return `🏥 **Financial Health Assessment**\n\nOverall Score: **${score}/100** — ${scoreGrade}\n\n**Scorecard**\n• Savings Rate: ${d.stats.savingsRate.toFixed(1)}% ${d.savingsGrade.emoji} ${d.stats.savingsRate >= 30 ? '(Great!)' : '(Target: 30%+)'}\n• Budget Control: ${d.overBudget.length === 0 ? 'Perfect — all categories within limits ✅' : `${d.overBudget.length} categories exceeded ⚠️`}\n• Goal Progress: ${d.goalProgress.filter(g => g.pct >= 50).length}/${d.goals.length} goals on track\n• Monthly Surplus: ₹${d.surplus.toLocaleString('en-IN')}\n• Transactions tracked: ${d.transactions.length}\n\n**Priority Action**: ${score < 60 ? `Boost savings by reducing **${d.topExpenses[0]?.[0]}** — your biggest variable expense.` : score < 80 ? 'Maintain discipline and route surplus into index funds.' : 'You\'re doing great — consider increasing your investment SIPs by 10%.'}`
  }

  // ── SIP / INVESTMENT ────────────────────────────────────────────────────
  if (q.match(/sip|invest|mutual fund|nifty|stocks|equity|wealth/)) {
    const sipAmount   = Math.round(d.surplus * 0.4)
    const midCapAmt   = Math.round(d.surplus * 0.2)
    const emergAmt    = Math.round(d.surplus * 0.25)
    const liquidAmt   = d.surplus - sipAmount - midCapAmt - emergAmt
    const tenYearVal  = Math.round(sipAmount * 12 * 17.5)

    return `📈 **Investment Recommendation**\n\nWith your monthly surplus of ₹${d.surplus.toLocaleString('en-IN')}, here's an optimal allocation:\n\n• 🛡️ Emergency Fund top-up: ₹${emergAmt.toLocaleString('en-IN')}/month\n• 📊 NIFTY 50 Index Fund SIP: ₹${sipAmount.toLocaleString('en-IN')}/month\n• 🚀 Mid-cap Fund: ₹${midCapAmt.toLocaleString('en-IN')}/month\n• 💧 Liquid Reserve: ₹${liquidAmt.toLocaleString('en-IN')}/month\n\n📊 **10-Year Projection** (at 12% CAGR):\nInvesting ₹${sipAmount.toLocaleString('en-IN')}/month in NIFTY 50 = **₹${tenYearVal.toLocaleString('en-IN')}** wealth\n\n⚡ Your Emergency Fund goal (${d.goalProgress.find(g => g.name?.toLowerCase().includes('emergency'))?.pct.toFixed(0) || '?'}% complete) should be topped up first before aggressively investing.`
  }

  // ── HOUSING ─────────────────────────────────────────────────────────────
  if (q.match(/housing|rent|home|apartment|accommodation/)) {
    const spent  = d.catExp['Housing'] || 0
    const limit  = d.budgets['Housing']?.limit || 0
    const pctInc = ((spent / d.stats.income) * 100).toFixed(1)
    const status = spent > limit ? `⚠️ over budget by ₹${(spent - limit).toLocaleString('en-IN')}` : `✅ within budget (${((spent/limit)*100).toFixed(0)}% used)`

    return `🏠 **Housing Expense Analysis**\n\n• Monthly Rent: ₹${spent.toLocaleString('en-IN')}\n• Budget Set: ₹${limit.toLocaleString('en-IN')}\n• Status: ${status}\n• % of Income: ${pctInc}% ${parseFloat(pctInc) > 30 ? '⚠️ (ideal is ≤30%)' : '✅ (healthy)'}\n\n**Reduction Options**:\n1. Negotiate a rent freeze with your landlord (saves ₹${Math.round(spent * 0.05).toLocaleString('en-IN')}/month)\n2. Find a flatmate to split costs (saves up to ₹${Math.round(spent * 0.4).toLocaleString('en-IN')}/month)\n3. Relocate 5–10 km away from city centre for lower rent\n\nEven a 10% reduction saves ₹${Math.round(spent * 0.1).toLocaleString('en-IN')}/month = **₹${Math.round(spent * 1.2).toLocaleString('en-IN')}/year** — enough to fully fund your ${d.goalProgress[1]?.name || 'vacation goal'}!`
  }

  // ── BUDGET PLAN ─────────────────────────────────────────────────────────
  if (q.match(/budget plan|plan.*budget|suggest.*budget|recommend.*budget|monthly plan/)) {
    const income = d.stats.income
    const plan = [
      { cat: 'Housing',       pct: 25, ideal: Math.round(income * 0.25) },
      { cat: 'Food & Dining', pct: 10, ideal: Math.round(income * 0.10) },
      { cat: 'Transport',     pct:  5, ideal: Math.round(income * 0.05) },
      { cat: 'Savings/SIP',   pct: 30, ideal: Math.round(income * 0.30) },
      { cat: 'Entertainment', pct:  5, ideal: Math.round(income * 0.05) },
      { cat: 'Healthcare',    pct:  3, ideal: Math.round(income * 0.03) },
      { cat: 'Shopping',      pct:  5, ideal: Math.round(income * 0.05) },
      { cat: 'Other/Buffer',  pct: 17, ideal: Math.round(income * 0.17) },
    ]
    const planList = plan.map(p => `• **${p.cat}** (${p.pct}%): ₹${p.ideal.toLocaleString('en-IN')}/month`).join('\n')
    return `📅 **Recommended Monthly Budget Plan**\nBased on your income of ₹${income.toLocaleString('en-IN')}:\n\n${planList}\n\n💡 This follows the **50/30/20 rule** adapted for India:\n• 50% Needs (housing, food, transport)\n• 20% Wants (entertainment, shopping)\n• 30% Savings & Investments\n\nYour current savings rate is ${d.stats.savingsRate.toFixed(1)}% — ${d.stats.savingsRate >= 30 ? "you're already at the target! 🎉" : `aim to get to 30% by cutting ₹${Math.round(income * 0.30 - d.surplus).toLocaleString('en-IN')}/month from discretionary spending.`}`
  }

  // ── INCOME BREAKDOWN ────────────────────────────────────────────────────
  if (q.match(/income|earn|salary|revenue|source/)) {
    const incList = d.topIncome.map(([cat, val]) =>
      `• **${cat}**: ₹${val.toLocaleString('en-IN')} (${((val / d.stats.income) * 100).toFixed(1)}%)`
    ).join('\n')
    const primaryIncome = d.topIncome[0]?.[1] || 0
    const diversification = d.topIncome.length > 1 ? `You have ${d.topIncome.length} income sources — great diversification!` : `You rely on a single income source. Consider adding a side stream.`
    return `💼 **Income Breakdown**\n\n${incList}\n\n**Total**: ₹${d.stats.income.toLocaleString('en-IN')}\n\n${diversification}\n\n💡 Your primary income (${d.topIncome[0]?.[0]}) covers ${((primaryIncome / d.stats.expense) * 100).toFixed(0)}% of your expenses — ${primaryIncome > d.stats.expense ? 'solid financial base!' : 'you need your secondary income to cover costs.'}`
  }

  // ── RECURRING EXPENSES ──────────────────────────────────────────────────
  if (q.match(/recurring|subscription|fixed|monthly.*expense|regular/)) {
    const subscriptions = d.transactions.filter(t => t.category === 'Subscriptions' || t.category === 'Utilities')
    const subTotal = subscriptions.reduce((s, t) => s + t.amount, 0)
    const subList = subscriptions.slice(0, 6).map(t => `• ${t.desc}: ₹${t.amount.toLocaleString('en-IN')}`).join('\n')
    return `🔄 **Recurring & Subscription Expenses**\n\n${subList || '• No subscriptions found in recent transactions'}\n\n**Total recurring spend**: ₹${subTotal.toLocaleString('en-IN')}/month\n\n💡 **Review checklist**:\n1. Are you using all your subscriptions? Cancel unused ones\n2. Annual plans are usually 20-40% cheaper than monthly\n3. Share family plans where possible\n\nCutting just 2 unused subscriptions could save ₹${Math.round(subTotal * 0.3).toLocaleString('en-IN')}/month!`
  }

  // ── DEFAULT FALLBACK ─────────────────────────────────────────────────────
  const tips = [
    `Based on your data: You earn ₹${d.stats.income.toLocaleString('en-IN')}, spend ₹${d.stats.expense.toLocaleString('en-IN')}, and save **${d.stats.savingsRate.toFixed(1)}%** ${d.savingsGrade.emoji}. Your biggest expense is **${d.topExpenses[0]?.[0]}** at ₹${d.topExpenses[0]?.[1]?.toLocaleString('en-IN')}. Monthly surplus: ₹${d.surplus.toLocaleString('en-IN')} — consider routing 40% into NIFTY SIP for long-term wealth.`,
    `Quick snapshot: ${d.overBudget.length === 0 ? '✅ All budgets on track!' : `⚠️ ${d.overBudget.length} budgets exceeded.`} You have ${d.goals.length} active goals, ${d.goalProgress.filter(g => g.pct >= 50).length} of which are 50%+ complete. With ₹${d.surplus.toLocaleString('en-IN')}/month surplus and disciplined investing, you're on a solid path.`,
    `Your financial grade: **${d.savingsGrade.grade}** ${d.savingsGrade.emoji} — savings rate of ${d.stats.savingsRate.toFixed(1)}%. Top spend: ${d.topExpenses[0]?.[0]} (₹${d.topExpenses[0]?.[1]?.toLocaleString('en-IN')}). ${d.topExpenses[0]?.[0] !== 'Housing' ? `A 15% cut there saves ₹${Math.round((d.topExpenses[0]?.[1] || 0) * 0.15).toLocaleString('en-IN')}/month.` : 'Focus on reducing variable costs like Food & Shopping.'}`,
  ]
  return tips[Math.floor(Math.random() * tips.length)]
}

// ─── Typing effect ────────────────────────────────────────────────────────
function useTypingEffect(text, speed = 10) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    setDisplayed('')
    setDone(false)
    let i = 0
    const timer = setInterval(() => {
      if (i < text.length) { setDisplayed(text.slice(0, ++i)) }
      else { clearInterval(timer); setDone(true) }
    }, speed)
    return () => clearInterval(timer)
  }, [text])
  return { displayed, done }
}

function AIMessage({ content, isLast }) {
  const { displayed } = useTypingEffect(isLast ? content : content, isLast ? 8 : 0)
  const text = isLast ? displayed : content
  return (
    <div style={{
      padding: '13px 16px',
      borderRadius: '18px 18px 18px 4px',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-subtle)',
      fontSize: 13, lineHeight: 1.8,
      color: 'var(--text-primary)',
      whiteSpace: 'pre-wrap',
      maxWidth: '84%',
    }}>
      {text}
    </div>
  )
}

export default function AIAssistant() {
  const store = useStore()
  const { addToast } = store

  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "👋 Namaste! I'm FinVault AI — your personal finance co-pilot.\n\nI have full access to your real transactions, budgets, goals, and savings data. Ask me anything and I'll give you personalized advice based on your actual numbers — no API key needed, always free!",
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef()
  const inputRef = useRef()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = useCallback(async (text) => {
    const userMsg = (text || input).trim()
    if (!userMsg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)
    await new Promise(r => setTimeout(r, 500 + Math.random() * 600))
    const reply = generateResponse(userMsg, store)
    setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 100)
  }, [input, messages, loading, store])

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Chat cleared! What would you like to know about your finances?" }])
    addToast('Chat cleared', 'info')
  }

  const d = analyzeFinances(store)

  return (
    <div>
      <SectionHeader title="AI Assistant" subtitle="Your personal finance co-pilot — 100% free, no API key needed" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
        {/* Chat */}
        <Card style={{ padding: 0, display: 'flex', flexDirection: 'column', height: '74vh', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-elevated)' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 16px var(--accent-primary-dim)' }}>✦</div>
              <div style={{ position: 'absolute', bottom: -1, right: -1, width: 11, height: 11, borderRadius: '50%', background: '#10B981', border: '2px solid var(--bg-elevated)', animation: 'glow-ring 2s ease infinite' }} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>FinVault AI</div>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10B981', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                Always online · No API needed · Full financial context
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={clearChat} style={{ marginLeft: 'auto' }}>Clear</Button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 10, animation: 'fadeInUp 0.25s ease' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0, marginBottom: 2 }}>✦</div>
                )}
                {msg.role === 'user' ? (
                  <div style={{ maxWidth: '80%', padding: '12px 16px', borderRadius: '18px 18px 4px 18px', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', fontSize: 13, lineHeight: 1.65, color: '#050A14', fontWeight: 500, boxShadow: '0 4px 16px var(--accent-primary-dim)', whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </div>
                ) : (
                  <AIMessage content={msg.content} isLast={i === messages.length - 1} />
                )}
                {msg.role === 'user' && (
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, color: '#050A14', flexShrink: 0, marginBottom: 2 }}>AD</div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, animation: 'fadeIn 0.2s ease' }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent-violet),var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>✦</div>
                <div style={{ padding: '12px 18px', borderRadius: '18px 18px 18px 4px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', display: 'flex', gap: 6, alignItems: 'center' }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-cyan)', animation: `typing-dot 1.2s ease ${i*0.2}s infinite` }} />)}
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Analyzing your finances...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: 10, background: 'var(--bg-elevated)' }}>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && !loading && send()}
              placeholder="Ask about your finances... (Enter to send)"
              disabled={loading}
              style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '10px 16px', fontSize: 13, color: 'var(--text-primary)', transition: 'var(--transition)' }}
              onFocus={e => (e.target.style.borderColor = 'var(--border-accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border-subtle)')}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: input.trim() && !loading ? 'linear-gradient(135deg,var(--accent-cyan),var(--accent-violet))' : 'var(--bg-card)', border: `1px solid ${input.trim() ? 'var(--border-accent)' : 'var(--border-subtle)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', fontSize: 18, transition: 'var(--transition)', color: input.trim() && !loading ? '#050A14' : 'var(--text-muted)', flexShrink: 0 }}
              onMouseEnter={e => { if (!loading && input.trim()) e.currentTarget.style.transform = 'scale(1.08)' }}
              onMouseLeave={e => e.currentTarget.style.transform = ''}
            >↑</button>
          </div>
        </Card>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <CardHeader title="Quick Prompts" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => send(p)} disabled={loading}
                  style={{ textAlign: 'left', padding: '9px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', cursor: loading ? 'not-allowed' : 'pointer', fontSize: 11.5, color: 'var(--text-secondary)', transition: 'var(--transition)', lineHeight: 1.4, width: '100%', opacity: loading ? 0.5 : 1 }}
                  onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor='var(--border-accent)'; e.currentTarget.style.color='var(--accent-cyan)'; e.currentTarget.style.background='var(--accent-cyan-dim)' }}}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border-subtle)'; e.currentTarget.style.color='var(--text-secondary)'; e.currentTarget.style.background='var(--bg-elevated)' }}
                >✦ {p}</button>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Live Context" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Transactions', value: `${store.transactions.length} records`, color: 'var(--accent-cyan)' },
                { label: 'Budget cats', value: `${Object.keys(store.budgets).length} active`, color: 'var(--accent-amber)' },
                { label: 'Over budget', value: d.overBudget.length === 0 ? 'None ✅' : `${d.overBudget.length} ⚠️`, color: d.overBudget.length > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' },
                { label: 'Goals tracked', value: `${store.goals.length} goals`, color: 'var(--accent-emerald)' },
                { label: 'Savings rate', value: `${d.stats.savingsRate.toFixed(1)}%`, color: d.stats.savingsRate > 25 ? 'var(--accent-emerald)' : 'var(--accent-amber)' },
                { label: 'Engine', value: 'FinVault AI ✦', color: 'var(--accent-violet)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{label}</span>
                  <span style={{ color, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, padding: '10px 12px', background: 'var(--accent-cyan-dim)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-md)', fontSize: 11, color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', lineHeight: 1.6 }}>
              ✦ No API key · Always works · Your real data
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
