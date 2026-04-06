import { useState, useEffect } from 'react'
import useStore from '@/store/useStore'
import { Modal, ModalFooter, Button, Input, Select } from '@/components/ui'
import { CATEGORY_META } from '@/data/mockData'
import { format } from 'date-fns'

export default function TransactionModal({ open, onClose, editTx = null }) {
  const { addTransaction, updateTransaction, addToast, role } = useStore()
  const isAdmin = role === 'Admin'

  const blank = { desc: '', amount: '', category: 'Food & Dining', type: 'expense', date: format(new Date(), 'yyyy-MM-dd'), note: '' }
  const [form, setForm] = useState(blank)

  useEffect(() => {
    if (editTx) {
      setForm({ desc: editTx.desc, amount: editTx.amount, category: editTx.category, type: editTx.type, date: editTx.date, note: editTx.note || '' })
    } else {
      setForm(blank)
    }
  }, [editTx, open])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = () => {
    if (!form.desc.trim() || !form.amount || !form.date) {
      addToast('Please fill all required fields', 'error'); return
    }
    const payload = { ...form, amount: parseFloat(form.amount) }
    if (editTx) {
      updateTransaction(editTx.id, payload)
      addToast('Transaction updated', 'success')
    } else {
      addTransaction(payload)
      addToast('Transaction added', 'success')
    }
    onClose()
  }

  const CATEGORIES = Object.keys(CATEGORY_META)

  const row = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }

  return (
    <Modal open={open} onClose={onClose} title={editTx ? 'Edit Transaction' : 'Add Transaction'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Input label="Description *" value={form.desc} onChange={e => set('desc', e.target.value)} placeholder="e.g. Netflix Subscription" />
        <div style={row}>
          <Input label="Amount (INR) *" type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" step="0.01" min="0" />
          <Input label="Date *" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </div>
        <div style={row}>
          <Select label="Category" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </Select>
          <Select label="Type" value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
        </div>
        <Input label="Note (optional)" value={form.note} onChange={e => set('note', e.target.value)} placeholder="Any additional notes..." />
      </div>
      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>{editTx ? 'Update' : 'Save Transaction'}</Button>
      </ModalFooter>
    </Modal>
  )
}
