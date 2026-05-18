import { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { parseResume } from '../lib/resume-parser'
import { scoreResume } from '../lib/scorer'
import { saveResult, generateId } from '../lib/storage'
import type { ScoreResult } from '../App'

export default function Upload() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'upload' | 'paste'>('upload')
  const [pastedText, setPastedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const handleFile = async (file: File) => {
    setError('')
    setLoading(true)
    setProgress('Parsing resume...')

    try {
      const text = await parseResume(file)
      if (!text.trim()) {
        throw new Error('Could not extract text from this file. The file might be empty or contain only images.')
      }
      await processText(text)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file')
      setLoading(false)
    }
  }

  const processText = async (text: string) => {
    try {
      setProgress('Sending to AI for scoring...')
      const result = await scoreResume(text, setProgress)

      const entry: ScoreResult = {
        id: generateId(),
        scores: result.scores,
        resumeText: text.slice(0, 5000), // Store first 5000 chars
        timestamp: Date.now(),
      }

      saveResult(entry)
      navigate(`/results/${entry.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scoring failed')
    } finally {
      setLoading(false)
    }
  }

  const handlePasteScore = async () => {
    if (!pastedText.trim()) {
      setError('Please paste your resume text first.')
      return
    }
    setError('')
    setLoading(true)
    await processText(pastedText)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Score Your Resume</h1>
      <p className="text-[var(--text-secondary)] mb-8">
        Upload your resume or paste the text to get an AI-powered score across 7 categories.
      </p>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode('upload')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'upload'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          📁 Upload File
        </button>
        <button
          onClick={() => setMode('paste')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'paste'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          📝 Paste Text
        </button>
      </div>

      {mode === 'upload' ? (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-[var(--accent)] bg-[var(--accent)]/10'
              : 'border-[var(--border)] hover:border-[var(--accent)]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="hidden"
          />
          <div className="text-4xl mb-4">📄</div>
          <p className="text-lg font-medium mb-1">Drop your resume here</p>
          <p className="text-[var(--text-secondary)] text-sm">
            or click to browse — PDF, DOCX, TXT supported
          </p>
        </div>
      ) : (
        <div>
          <textarea
            value={pastedText}
            onChange={e => setPastedText(e.target.value)}
            placeholder="Paste your resume text here..."
            className="w-full h-64 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-4 text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50 resize-y focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          <button
            onClick={handlePasteScore}
            disabled={loading}
            className="mt-4 w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Score Resume
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="mt-6 text-center">
          <div className="inline-block w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-[var(--text-secondary)]">{progress}</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mt-6 p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
          <p className="font-medium">⚠️ {error}</p>
          <p className="text-sm mt-1 text-red-400">
            Make sure Ollama is running with the glm-5.1:cloud model available.
          </p>
        </div>
      )}
    </div>
  )
}