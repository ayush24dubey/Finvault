import { subDays, format } from 'date-fns'

export const CATEGORY_META = {
  'Food & Dining':    { color: '#F43F5E', icon: '🍽️' },
  'Transportation':   { color: '#F59E0B', icon: '🚗' },
  'Entertainment':    { color: '#8B5CF6', icon: '🎬' },
  'Utilities':        { color: '#22D3EE', icon: '⚡' },
  'Healthcare':       { color: '#10B981', icon: '💊' },
  'Shopping':         { color: '#EC4899', icon: '🛍️' },
  'Salary':           { color: '#10B981', icon: '💼' },
  'Freelance':        { color: '#22D3EE', icon: '💻' },
  'Investment':       { color: '#F59E0B', icon: '📈' },
  'Housing':          { color: '#6366F1', icon: '🏠' },
  'Subscriptions':    { color: '#A78BFA', icon: '📦' },
  'Education':        { color: '#34D399', icon: '📚' },
}

const today = new Date()
const d = (n) => format(subDays(today, n), 'yyyy-MM-dd')

export const INITIAL_TRANSACTIONS = [
  { id: 1,  desc: 'Monthly Salary',              amount: 85000, category: 'Salary',        type: 'income',  date: d(0),  note: 'Primary employment' },
  { id: 2,  desc: 'Freelance — UI Design',        amount: 24000, category: 'Freelance',     type: 'income',  date: d(1),  note: 'Client: Acme Corp' },
  { id: 3,  desc: 'Apartment Rent',               amount: 18000, category: 'Housing',       type: 'expense', date: d(2),  note: '3BHK, Bandra West' },
  { id: 4,  desc: 'BigBasket Groceries',          amount: 2450,  category: 'Food & Dining', type: 'expense', date: d(2),  note: '' },
  { id: 5,  desc: 'Netflix + Spotify Bundle',     amount: 649,   category: 'Subscriptions', type: 'expense', date: d(3),  note: '' },
  { id: 6,  desc: 'NIFTY 50 Index Fund',          amount: 15500, category: 'Investment',    type: 'income',  date: d(3),  note: 'SIP returns' },
  { id: 7,  desc: 'BEST Electricity Bill',        amount: 880,   category: 'Utilities',     type: 'expense', date: d(4),  note: 'BEST Mumbai' },
  { id: 8,  desc: 'Uber Rides',                   amount: 670,   category: 'Transportation',type: 'expense', date: d(4),  note: '' },
  { id: 9,  desc: 'Apollo Clinic Visit',          amount: 1200,  category: 'Healthcare',    type: 'expense', date: d(5),  note: 'Annual checkup' },
  { id: 10, desc: 'Amazon Shopping',              amount: 1850,  category: 'Shopping',      type: 'expense', date: d(5),  note: 'Electronics' },
  { id: 11, desc: 'Zomato Dinner',                amount: 980,   category: 'Food & Dining', type: 'expense', date: d(6),  note: '' },
  { id: 12, desc: 'Cult Fit Membership',          amount: 1499,  category: 'Entertainment', type: 'expense', date: d(6),  note: 'Monthly gym' },
  { id: 13, desc: 'Jio Fiber Internet',           amount: 999,   category: 'Utilities',     type: 'expense', date: d(7),  note: '' },
  { id: 14, desc: 'Freelance — Logo Design',      amount: 8000,  category: 'Freelance',     type: 'income',  date: d(7),  note: 'Startup client' },
  { id: 15, desc: 'Coffee & Snacks',              amount: 420,   category: 'Food & Dining', type: 'expense', date: d(8),  note: '' },
  { id: 16, desc: 'Mumbai Local Pass',            amount: 350,   category: 'Transportation',type: 'expense', date: d(8),  note: 'Monthly' },
  { id: 17, desc: 'Udemy Pro Course',             amount: 1999,  category: 'Education',     type: 'expense', date: d(9),  note: 'React Advanced' },
  { id: 18, desc: 'Star Health Insurance',        amount: 2200,  category: 'Healthcare',    type: 'expense', date: d(10), note: 'Annual premium / 12' },
  { id: 19, desc: 'H&M Clothing',                amount: 3100,  category: 'Shopping',      type: 'expense', date: d(10), note: '' },
  { id: 20, desc: 'Q1 Dividend — HDFC Bank',      amount: 7500,  category: 'Investment',    type: 'income',  date: d(11), note: 'HDFC Bank div.' },
  { id: 21, desc: 'Swiggy Lunch',                 amount: 650,   category: 'Food & Dining', type: 'expense', date: d(12), note: '' },
  { id: 22, desc: 'Adobe Creative Cloud',         amount: 1675,  category: 'Subscriptions', type: 'expense', date: d(13), note: '' },
  { id: 23, desc: 'Book — Atomic Habits',         amount: 299,   category: 'Education',     type: 'expense', date: d(14), note: '' },
  { id: 24, desc: 'Q1 Performance Bonus',         amount: 12000, category: 'Salary',        type: 'income',  date: d(15), note: 'Q1 performance bonus' },
  { id: 25, desc: 'Petrol / CNG Refill',          amount: 780,   category: 'Transportation',type: 'expense', date: d(16), note: '' },
]

export const INITIAL_BUDGETS = {
  'Food & Dining':  { limit: 5000,  color: '#F43F5E' },
  'Transportation': { limit: 2000,  color: '#F59E0B' },
  'Entertainment':  { limit: 3000,  color: '#8B5CF6' },
  'Utilities':      { limit: 2500,  color: '#22D3EE' },
  'Healthcare':     { limit: 3000,  color: '#10B981' },
  'Shopping':       { limit: 5000,  color: '#EC4899' },
  'Housing':        { limit: 20000, color: '#6366F1' },
  'Subscriptions':  { limit: 2000,  color: '#A78BFA' },
  'Education':      { limit: 3000,  color: '#34D399' },
}

export const INITIAL_GOALS = [
  { id: 1, name: 'Emergency Fund',   icon: '🛡️', target: 300000, current: 185000, color: '#22D3EE', deadline: '2026-12', monthly: 12000 },
  { id: 2, name: 'Europe Vacation',  icon: '✈️', target: 150000, current: 62000,  color: '#F59E0B', deadline: '2026-09', monthly: 12000 },
  { id: 3, name: 'New MacBook Pro',  icon: '💻', target: 220000, current: 180000, color: '#10B981', deadline: '2026-06', monthly: 15000 },
  { id: 4, name: 'Investment Corpus',icon: '📈', target: 1000000,current: 420000, color: '#8B5CF6', deadline: '2028-12', monthly: 20000 },
]

export const MONTHLY_CASHFLOW = [
  { month: 'May 25',  income: 82000,  expense: 68000 },
  { month: 'Jun 25',  income: 85000,  expense: 71000 },
  { month: 'Jul 25',  income: 91000,  expense: 65000 },
  { month: 'Aug 25',  income: 88000,  expense: 73000 },
  { month: 'Sep 25',  income: 94000,  expense: 69000 },
  { month: 'Oct 25',  income: 92000,  expense: 75000 },
  { month: 'Nov 25',  income: 101000, expense: 71000 },
  { month: 'Dec 25',  income: 98000,  expense: 78000 },
  { month: 'Jan 26',  income: 112000, expense: 74000 },
  { month: 'Feb 26',  income: 108000, expense: 76000 },
  { month: 'Mar 26',  income: 121000, expense: 79000 },
  { month: 'Apr 26',  income: 124500, expense: 78300, forecast: true },
  { month: 'May 26',  income: 131000, expense: 76000, forecast: true },
  { month: 'Jun 26',  income: 134000, expense: 74000, forecast: true },
]

export const SCORE_HISTORY = [
  { month: 'Oct', score: 720 },
  { month: 'Nov', score: 732 },
  { month: 'Dec', score: 745 },
  { month: 'Jan', score: 738 },
  { month: 'Feb', score: 751 },
  { month: 'Mar', score: 770 },
  { month: 'Apr', score: 782 },
]

export const CHART_COLORS = {
  cyan:    '#22D3EE',
  emerald: '#10B981',
  rose:    '#F43F5E',
  amber:   '#F59E0B',
  violet:  '#8B5CF6',
  pink:    '#EC4899',
  indigo:  '#6366F1',
  teal:    '#14B8A6',
}

export const GRID_STYLE = {
  stroke: 'rgba(255,255,255,0.05)',
  strokeDasharray: '3 3',
}

export const AXIS_STYLE = {
  tick: { fill: '#4A6080', fontSize: 11, fontFamily: 'DM Sans' },
}

export const TOOLTIP_STYLE = {
  contentStyle: {
    background: '#0F1E35',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10,
    color: '#F1F5F9',
    fontSize: 12,
    fontFamily: 'DM Sans',
  },
  itemStyle: { color: '#94A3B8' },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
}

// Legacy aliases (for backward compat)
export const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export const fmtFull = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

export const fmtPct = (n) => `${n.toFixed(1)}%`

export const clamp = (val, min, max) => Math.min(max, Math.max(min, val))
