import type { ScoreResult } from '../App'

const STORAGE_KEY = 'resume-scorer-history'

export function getHistory(): ScoreResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveResult(result: ScoreResult): void {
  const history = getHistory()
  history.unshift(result)
  // Keep last 50 entries
  if (history.length > 50) history.length = 50
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export function getResult(id: string): ScoreResult | undefined {
  return getHistory().find(r => r.id === id)
}

export function deleteResult(id: string): void {
  const history = getHistory().filter(r => r.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function exportAsMarkdown(result: ScoreResult): string {
  const s = result.scores
  const date = new Date(result.timestamp).toLocaleDateString()
  const lines = [
    `# Resume Score Report`,
    `**Date:** ${date}`,
    `**Overall Score:** ${s.overall.score}/100`,
    ``,
    `## Category Scores`,
    ``,
    `| Category | Score | Rating |`,
    `|----------|-------|--------|`,
  ]

  const categories: { key: keyof typeof s; label: string }[] = [
    { key: 'impact', label: 'Impact & Results' },
    { key: 'skills', label: 'Skills Match' },
    { key: 'formatting', label: 'Formatting & Readability' },
    { key: 'experience', label: 'Experience Relevance' },
    { key: 'education', label: 'Education & Certs' },
    { key: 'keywords', label: 'Keywords' },
  ]

  for (const { key, label } of categories) {
    const entry = s[key] as { score: number; suggestions: string[] }
    const rating = entry.score >= 71 ? '🟢 Strong' : entry.score >= 41 ? '🟡 Average' : '🔴 Needs Work'
    lines.push(`| ${label} | ${entry.score}/100 | ${rating} |`)
  }

  lines.push('')
  lines.push('## Improvement Suggestions')
  lines.push('')

  for (const { key, label } of categories) {
    const entry = s[key] as { score: number; suggestions: string[] }
    if (entry.suggestions?.length) {
      lines.push(`### ${label}`)
      for (const tip of entry.suggestions) {
        lines.push(`- ${tip}`)
      }
      lines.push('')
    }
  }

  return lines.join('\n')
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}