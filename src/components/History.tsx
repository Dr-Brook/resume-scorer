import { getHistory, clearHistory, exportAsMarkdown } from '../lib/storage'
import type { ScoreResult } from '../App'
import { scoreColor } from './ScoreDashboard'

export default function History() {
  const history: ScoreResult[] = getHistory()

  const handleClear = () => {
    if (confirm('Clear all history? This cannot be undone.')) {
      clearHistory()
      window.location.reload()
    }
  }

  const handleExport = (result: ScoreResult) => {
    const md = exportAsMarkdown(result)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resume-score-${new Date(result.timestamp).toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">📭</div>
        <p className="text-xl mb-2">No scores yet</p>
        <p className="text-[var(--text-secondary)] mb-6">
          Score your first resume to see results here.
        </p>
        <a
          href="/"
          className="px-6 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg transition-colors no-underline"
        >
          Score a Resume
        </a>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Score History</h1>
        <button
          onClick={handleClear}
          className="text-sm text-red-400 hover:text-red-300 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-3">
        {history.map(result => (
          <div
            key={result.id}
            className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-4 flex items-center justify-between hover:border-[var(--accent)]/50 transition-colors"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span
                  className="text-2xl font-bold"
                  style={{ color: scoreColor(result.scores.overall.score) }}
                >
                  {result.scores.overall.score}
                </span>
                <span className="text-[var(--text-secondary)] text-sm">
                  / 100
                </span>
              </div>
              <p className="text-[var(--text-secondary)] text-sm">
                {new Date(result.timestamp).toLocaleString()}
              </p>
              <p className="text-[var(--text-secondary)] text-xs mt-1 truncate max-w-md">
                {result.resumeText.slice(0, 120)}...
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <a
                href={`/results/${result.id}`}
                className="px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-sm no-underline transition-colors"
              >
                View
              </a>
              <button
                onClick={() => handleExport(result)}
                className="px-3 py-1.5 bg-[var(--bg-tertiary)] hover:bg-[var(--accent)]/20 text-[var(--text-primary)] rounded-lg text-sm transition-colors"
              >
                Export
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}