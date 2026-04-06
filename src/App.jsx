import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { Toaster } from '@/components/ui'
import Dashboard    from '@/pages/Dashboard'
import Transactions from '@/pages/Transactions'
import Insights     from '@/pages/Insights'
import Budget       from '@/pages/Budget'
import Goals        from '@/pages/Goals'
import Score        from '@/pages/Score'
import AIAssistant  from '@/pages/AIAssistant'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/"             element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/insights"     element={<Insights />} />
          <Route path="/budget"       element={<Budget />} />
          <Route path="/goals"        element={<Goals />} />
          <Route path="/score"        element={<Score />} />
          <Route path="/ai"           element={<AIAssistant />} />
        </Routes>
      </AppLayout>
      <Toaster />
    </BrowserRouter>
  )
}
