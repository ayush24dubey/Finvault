// INR formatting
export const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export const fmtFull = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

export const fmtPct = (n) => `${n.toFixed(1)}%`

export const clamp = (val, min, max) => Math.min(max, Math.max(min, val))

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

// Theme-aware tooltip (reads CSS vars at runtime)
export const getTooltipStyle = () => ({
  contentStyle: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    borderRadius: 10,
    color: 'var(--text-primary)',
    fontSize: 12,
    fontFamily: 'DM Sans',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  },
  itemStyle: { color: 'var(--text-secondary)' },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
})
