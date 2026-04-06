# FinVault — Personal Finance OS

A premium, production-grade React finance dashboard built for the Zorvyn Frontend Developer Intern assessment.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🏗️ Tech Stack

| Tool | Purpose |
|------|---------|
| **React 19** | UI framework |
| **Vite** | Lightning-fast build tool |
| **React Router v6** | Client-side multi-page routing |
| **Zustand** | Global state management with `persist` middleware |
| **Recharts** | Charts (Area, Bar, Line, Radar, Pie) |
| **date-fns** | Date formatting |
| **Lucide React** | Icon set |
| **localStorage** | Persistent data storage |
| **Claude API** | AI financial assistant (claude-sonnet-4) |

## 📁 Project Structure

```
src/
├── pages/
│   ├── Dashboard.jsx       ← Overview: stats, cash flow, heatmap
│   ├── Transactions.jsx    ← CRUD table with filters & sort
│   ├── Insights.jsx        ← Smart spending analysis & charts
│   ├── Budget.jsx          ← Budget planner with radar chart
│   ├── Goals.jsx           ← Goal tracking + projection charts
│   ├── Score.jsx           ← Financial health score (300–850)
│   └── AIAssistant.jsx     ← Claude-powered chat advisor
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx   ← Main layout wrapper
│   │   ├── Sidebar.jsx     ← Navigation + role switcher
│   │   └── Topbar.jsx      ← Search, export, notifications
│   └── ui/
│       ├── index.jsx       ← Card, Button, Input, Modal, Toast, etc.
│       └── TransactionModal.jsx
├── store/
│   └── useStore.js         ← Zustand store (persisted)
├── data/
│   └── mockData.js         ← 25 realistic transactions + budgets + goals
└── utils/
    └── format.js           ← Currency formatters + chart helpers
```

## ✅ Requirements Coverage

### Core Requirements
- ✅ **Dashboard Overview** — 4 stat cards with sparklines, 12-month cash flow chart (Area), donut spending breakdown
- ✅ **Transactions Section** — Table with date/amount/category/type, search, multi-filter, sort (4 modes), pagination-ready
- ✅ **Role-Based UI** — Admin (full CRUD), Viewer (read-only), Analyst (no edit) — switch via sidebar dropdown
- ✅ **Insights Section** — 6 insight cards, monthly comparison bar chart, category trend line chart, daily velocity chart
- ✅ **State Management** — Zustand with localStorage persistence; transactions, budgets, goals, role, UI state

### Optional Enhancements (ALL implemented)
- ✅ **Dark mode** — Premium dark luxury theme throughout
- ✅ **Data persistence** — localStorage via Zustand persist middleware
- ✅ **AI integration** — Real Claude API chat in dedicated AI page
- ✅ **Animations** — fadeInUp on cards, pulse on AI dot, hover transitions
- ✅ **Export** — CSV, JSON, Print from topbar

## 🌟 Advanced Features (Beyond Requirements)

| Feature | Description |
|---------|-------------|
| **Financial Health Score** | 300–850 credit-score-style gauge with canvas arc, breakdown bars, risk indicators |
| **AI Net Worth Projection** | 3-scenario forecast (Optimistic / Realistic / Conservative) |
| **AI Forecast Toggle** | Live/forecast toggle on cash flow chart |
| **Transaction Activity Heatmap** | GitHub-style 12-month visual |
| **Budget Radar Chart** | Budget vs actual as a radar/spider chart |
| **Spending Velocity** | Daily burn-rate bar chart with over-threshold highlighting |
| **Goal Manager** | Add/edit/delete goals with custom icon, color, deadline picker |
| **AI Chat Assistant** | Full Claude API chat with live financial context injection |
| **Sidebar toggle** | Collapsible sidebar for more screen real estate |
| **Role persistence** | Role saved in localStorage across sessions |
| **Toast notifications** | Elegant feedback for all user actions |
| **Responsive layout** | Sidebar collapses, grids reflow on smaller screens |
| **Custom SVG favicon** | FinVault "FV" branded tab icon |

## 🎭 Role-Based Access

| Feature | Admin | Analyst | Viewer |
|---------|-------|---------|--------|
| View all data | ✅ | ✅ | ✅ |
| Add transaction | ✅ | ❌ | ❌ |
| Edit transaction | ✅ | ❌ | ❌ |
| Delete transaction | ✅ | ❌ | ❌ |
| Edit budgets | ✅ | ❌ | ❌ |
| Add/edit goals | ✅ | ❌ | ❌ |
| Export data | ✅ | ✅ | ✅ |
| AI Assistant | ✅ | ✅ | ✅ |

## 🎨 Design Philosophy

**Aesthetic**: Premium dark luxury — deep navy backgrounds, cyan/emerald accents, gold highlights. Inspired by Bloomberg Terminal meets Vercel Dashboard.

**Typography**: Syne (display/headings) + DM Sans (body) + JetBrains Mono (data/labels).

**Motion**: Staggered `fadeInUp` on cards, smooth progress bar animations, hover micro-interactions.

## 📸 Pages

1. **Dashboard** — Financial overview with heatmap, charts, recent transactions, budget mini-view
2. **Transactions** — Full-featured data table with search/filter/sort/CRUD
3. **Insights** — 6 auto-generated insight cards + 3 analysis charts
4. **Budget** — Category-by-category budget tracker + radar chart + alerts
5. **Goals & Forecast** — Goal progress cards + net worth 3-scenario projection
6. **Health Score** — Canvas gauge, breakdown bars, history chart, risk matrix
7. **AI Assistant** — Full-screen Claude-powered financial advisor chat
