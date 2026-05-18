import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-[var(--text-primary)] no-underline flex items-center gap-2">
            <span className="text-2xl">📋</span>
            Resume Scorer
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline text-sm transition-colors"
            >
              Score
            </Link>
            <Link
              to="/history"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline text-sm transition-colors"
            >
              History
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}