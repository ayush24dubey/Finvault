import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { INITIAL_TRANSACTIONS, INITIAL_BUDGETS, INITIAL_GOALS } from '@/data/mockData'

const useStore = create(
  persist(
    (set, get) => ({
      role: 'Admin',
      setRole: (role) => set({ role }),

      transactions: INITIAL_TRANSACTIONS,
      addTransaction: (tx) =>
        set((s) => ({ transactions: [{ ...tx, id: Date.now() }, ...s.transactions] })),
      updateTransaction: (id, data) =>
        set((s) => ({ transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...data } : t)) })),
      deleteTransaction: (id) =>
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      budgets: INITIAL_BUDGETS,
      updateBudget: (cat, limit) =>
        set((s) => ({ budgets: { ...s.budgets, [cat]: { ...s.budgets[cat], limit } } })),

      goals: INITIAL_GOALS,
      addGoal: (goal) =>
        set((s) => ({ goals: [...s.goals, { ...goal, id: Date.now() }] })),
      updateGoal: (id, data) =>
        set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...data } : g)) })),
      deleteGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      // Theme: 'dark' | 'light' | 'custom'
      theme: 'dark',
      setTheme: (theme) => {
        set({ theme })
        document.documentElement.setAttribute('data-theme', theme)
      },

      toasts: [],
      addToast: (msg, type = 'info') =>
        set((s) => ({ toasts: [...s.toasts, { id: Date.now(), msg, type }] })),
      removeToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      getStats: () => {
        const { transactions } = get()
        const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
        const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
        const net     = income - expense
        const savingsRate = income > 0 ? (net / income) * 100 : 0
        return { income, expense, net, savingsRate }
      },
      getCategoryTotals: (type = null) => {
        const { transactions } = get()
        return transactions
          .filter(t => !type || t.type === type)
          .reduce((acc, t) => ({ ...acc, [t.category]: (acc[t.category] || 0) + t.amount }), {})
      },
    }),
    {
      name: 'finvault-store-v2',
      partialize: (s) => ({
        transactions: s.transactions,
        budgets: s.budgets,
        goals: s.goals,
        role: s.role,
        theme: s.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          document.documentElement.setAttribute('data-theme', state.theme)
        }
      },
    }
  )
)

export default useStore
