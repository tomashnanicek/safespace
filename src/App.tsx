import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Sidebar } from './components/layout/Sidebar'
import { BottomNav } from './components/layout/BottomNav'
import { TodayPage } from './features/today/TodayPage'
import { MealsPage } from './features/meals/MealsPage'
import { ActivitiesPage } from './features/activities/ActivitiesPage'
import { WellbeingPage } from './features/wellbeing/WellbeingPage'
import { MoviesPage } from './features/movies/MoviesPage'
import { DeadlinesPage } from './features/deadlines/DeadlinesPage'
import { MorningReportPage } from './features/reports/MorningReportPage'
import { EveningReportPage } from './features/reports/EveningReportPage'
import { ReportsPage } from './features/reports/ReportsPage'
import { OverthinkingPage } from './features/overthinking/OverthinkingPage'
import { TherapyPage } from './features/therapy/TherapyPage'
import { TodosPage } from './features/todos/TodosPage'
import { ChatPage } from './features/chat/ChatPage'

export default function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
      <div className="flex h-full min-h-screen bg-[#09090B]">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-28 md:pb-8">
          <div className="max-w-5xl mx-auto">
            <Routes>
              <Route path="/" element={<TodayPage />} />
              <Route path="/overthinking" element={<OverthinkingPage />} />
              <Route path="/morning" element={<MorningReportPage />} />
              <Route path="/evening" element={<EveningReportPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/meals" element={<MealsPage />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/wellbeing" element={<WellbeingPage />} />
              <Route path="/movies" element={<MoviesPage />} />
              <Route path="/deadlines" element={<DeadlinesPage />} />
              <Route path="/therapy" element={<TherapyPage />} />
              <Route path="/todos" element={<TodosPage />} />
              <Route path="/chat" element={<ChatPage />} />
            </Routes>
          </div>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
    </AuthProvider>
  )
}
