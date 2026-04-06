import { useState, useMemo } from 'react'
import useStore from '@/store/useStore'
import { Card, Button, EmptyState, Badge, SectionHeader } from '@/components/ui'
import { CATEGORY_META } from '@/data/mockData'
import { fmtFull } from '@/utils/format'
import TransactionModal from '@/components/ui/TransactionModal'

export default function Transactions() {
  const { transactions, deleteTransaction, addToast, role } = useStore()
  const isAdmin = role === 'Admin'

  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('')
  const [type, setType] = useState('')
  const [sort, setSort] = useState('date-desc')
  const [txModal, setTxModal] = useState(false)
  const [editTx, setEditTx] = useState(null)

  const filtered = useMemo(() => {
    let data = [...transactions]
    if (search) data = data.filter(t => t.desc.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()) || (t.note && t.note.toLowerCase().includes(search.toLowerCase())))
    if (cat) data = data.filter(t => t.category === cat)
    if (type) data = data.filter(t => t.type === type)
    data.sort((a, b) => {
      if (sort === 'date-desc') return new Date(b.date) - new Date(a.date)
      if (sort === 'date-asc') return new Date(a.date) - new Date(b.date)
      if (sort === 'amount-desc') return b.amount - a.amount
      return a.amount - b.amount
    })
    return data
  }, [transactions, search, cat, type, sort])

  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(id)
      addToast('Transaction deleted', 'info')
    }
  }

  const handleEdit = (tx) => { setEditTx(tx); setTxModal(true) }

  const inputStyle = { background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '7px 12px', fontSize: 12, color: 'var(--text-primary)', cursor: 'pointer' }

  const totalIncome  = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

  return (
    <div>
      <SectionHeader title="Transactions" subtitle="Manage and review all your financial activity">
        {isAdmin && (
          <Button variant="primary" size="sm" onClick={() => { setEditTx(null); setTxModal(true) }} style={{ marginTop: 12 }}>
            + Add Transaction
          </Button>
        )}
      </SectionHeader>

      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Filtered Results', value: `${filtered.length} records`, color: 'var(--accent-cyan)' },
          { label: 'Total Income', value: `+${fmtFull(totalIncome)}`, color: 'var(--accent-emerald)' },
          { label: 'Total Expenses', value: `-${fmtFull(totalExpense)}`, color: 'var(--accent-rose)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{label}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 14, color }}>{value}</span>
          </div>
        ))}
      </div>

      <Card>
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1', minWidth: 180, maxWidth: 280 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 12 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ ...inputStyle, width: '100%', paddingLeft: 30 }} />
          </div>
          <select value={cat} onChange={e => setCat(e.target.value)} style={inputStyle}>
            <option value="">All Categories</option>
            {Object.keys(CATEGORY_META).map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={type} onChange={e => setType(e.target.value)} style={inputStyle}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
          {(search || cat || type) && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setCat(''); setType('') }}>Clear</Button>
          )}
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <EmptyState icon="📋" title="No transactions found" subtitle="Try adjusting your filters" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Date', 'Description', 'Category', 'Type', 'Amount', ...(isAdmin ? ['Actions'] : [])].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid var(--border-subtle)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')} onMouseLeave={e => (e.currentTarget.style.background = '')}>
                    <td style={{ padding: '11px 12px', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{t.date}</td>
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <span style={{ fontSize: 16 }}>{CATEGORY_META[t.category]?.icon || '💳'}</span>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 500 }}>{t.desc}</div>
                          {t.note && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t.note}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 600, fontFamily: 'var(--font-mono)', background: (CATEGORY_META[t.category]?.color || '#22D3EE') + '22', color: CATEGORY_META[t.category]?.color || '#22D3EE', border: `1px solid ${(CATEGORY_META[t.category]?.color || '#22D3EE')}44` }}>
                        {t.category}
                      </span>
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 500, padding: '2px 8px', borderRadius: 10, background: t.type === 'income' ? 'var(--accent-emerald-dim)' : 'var(--accent-rose-dim)', color: t.type === 'income' ? 'var(--accent-emerald)' : 'var(--accent-rose)', border: `1px solid ${t.type === 'income' ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}` }}>
                        {t.type}
                      </span>
                    </td>
                    <td style={{ padding: '11px 12px', fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 12, color: t.type === 'income' ? 'var(--accent-emerald)' : 'var(--accent-rose)', whiteSpace: 'nowrap' }}>
                      {t.type === 'income' ? '+' : '-'}{fmtFull(t.amount)}
                    </td>
                    {isAdmin && (
                      <td style={{ padding: '11px 12px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(t)} style={{ padding: '4px 8px' }}>✏️</Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(t.id)} style={{ padding: '4px 8px' }}>🗑</Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <TransactionModal
        open={txModal}
        onClose={() => { setTxModal(false); setEditTx(null) }}
        editTx={editTx}
      />
    </div>
  )
}
