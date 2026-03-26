import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { DashboardPage } from '@/pages/dashboard'
import { SkillsPage } from '@/pages/skills'
import { GoalsPage } from '@/pages/goals'
import { AchievementsPage } from '@/pages/achievements'
import { YearReviewPage } from '@/pages/year-review'
import { SettingsPage } from '@/pages/settings'
import { Toaster } from '@/components/ui/toast'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/year-review" element={<YearReviewPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      <Toaster />
    </BrowserRouter>
  )
}

export default App
