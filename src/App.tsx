import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Upload from './components/Upload'
import ScoreDashboard from './components/ScoreDashboard'
import History from './components/History'

export interface ScoreResult {
  scores: {
    impact: { score: number; suggestions: string[] }
    skills: { score: number; suggestions: string[] }
    formatting: { score: number; suggestions: string[] }
    experience: { score: number; suggestions: string[] }
    education: { score: number; suggestions: string[] }
    keywords: { score: number; suggestions: string[] }
    overall: { score: number }
  }
  resumeText: string
  timestamp: number
  id: string
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Upload />} />
        <Route path="/results/:id" element={<ScoreDashboard />} />
        <Route path="/history" element={<History />} />
      </Route>
    </Routes>
  )
}

export default App