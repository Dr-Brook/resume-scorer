import { useParams, useNavigate, Link } from 'react-router'
import { getResult, exportAsMarkdown, deleteResult } from '../lib/storage'
import CategoryScore from './CategoryScore'
import type { ScoreResult } from '../App'

export function scoreColor(score: number): string {
  if (score >= 71) return 'var(--success)'
  if (score >= 41) return 'var(--warning)'
  return 'var(--danger)'
}

function CircularGauge({ score, label, size = 120 }: { score: number; label: string; size?: number }) {
  const radius = (size - 12) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = scoreColor(score)

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-tertiary)"
          strokeWidth="8"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <span className="absolute font-bold text-2xl" style={{ color, transform: 'translateY(20px)' }}>
        {score}
      </span>
      <p className="text-sm text-[var(--text-secondary)] mt-1">{label}</p>
    </div>
  )
}

const CATEGORIES: { key: keyof ScoreResult['scores']; label: string }[] = [
  { key: 'impact', label: 'Impact & Results' },
  { key: 'skills', label: 'Skills Match' },
  { key: 'formatting', label: 'Formatting & Readability' },
  { key: 'experience', label: 'Experience Relevance' },
  { key: 'education', label: 'Education & Certs' },
  { key: 'keywords', label: 'Keywords' },
]

export default function ScoreDashboard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const result = getResult(id!)

  if (!result) {
    return (
      <div className="text-center py-16">
        <p className="text-xl mb-4">Result not found</p>
        <Link to="/" className="text-[var(--accent)] hover:underline">
          Score a new resume
        </Link>
      </div>
    )
  }

  const { scores } = result

  const handleExport = () => {
    const md = exportAsMarkdown(result)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resume-score-${new Date(result.timestamp).toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDelete = () => {
    if (confirm('Delete this result?')) {
      deleteResult(id!)
      navigate('/history')
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Resume Score</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1">
            {new Date(result.timestamp).toLocaleString()}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--accent)]/20 text-[var(--text-primary)] rounded-lg text-sm transition-colors"
          >
            📥 Export MD
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-red-900/30 text-red-400 rounded-lg text-sm transition-colors"
          >
            🗑️ Delete
          </button>
        </div>
      </div>

      {/* Overall Score */}
      <div className="flex justify-center mb-10">
        <div className="relative">
          <CircularGauge score={scores.overall.score} label="Overall Score" size={160} />
        </div>
      </div>

      {/* Category Scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {CATEGORIES.map(({ key, label }) => (
          <CategoryScore
            key={key}
            label={label}
            score={scores[key].score}
            suggestions={'suggestions' in scores[key] ? (scores[key] as { score: number; suggestions: string[] }).suggestions : []}
          />
        ))}
      </div>

      {/* Back Link */}
      <div className="text-center">
        <Link
          to="/"
          className="text-[var(--accent)] hover:underline text-sm"
        >
          ← Score another resume
        </Link>
      </div>
    </div>
  )
}