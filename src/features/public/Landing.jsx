import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Code2, ShieldCheck, Zap } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Navbar */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
              PB
            </div>
            <span className="font-bold text-base">Payload Bench</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
            <Link to="/features" className="hover:text-ink transition-colors">Features</Link>
            <Link to="/docs" className="hover:text-ink transition-colors">Docs</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-ink hover:text-primary px-3 py-2">
              Log in
            </Link>
            <Link to="/signup" className="text-sm font-semibold bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors shadow-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
          API Scenario & Testing Workbench
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-ink max-w-3xl mx-auto leading-tight mb-6">
          Design API scenarios.{' '}
          <span className="text-primary">Generate tests.</span>{' '}
          Catch frontend failures.
        </h1>
        <p className="text-base md:text-lg text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
          Import your OpenAPI specification, test real API responses, create realistic edge cases, and export ready-to-use MSW handlers, Vitest tests, and Playwright specs.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors shadow-sm"
          >
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/features"
            className="inline-flex items-center gap-2 bg-surface border border-border text-ink px-6 py-3 rounded-lg text-sm font-semibold hover:bg-canvas transition-colors"
          >
            See how it works
          </Link>
        </div>
      </section>

      {/* Problem -> Solution */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Code2,
            title: 'Import OpenAPI 3.x',
            desc: 'Paste or upload JSON/YAML specs. We parse paths, methods, parameters, request bodies, and response schemas.',
          },
          {
            icon: Zap,
            title: 'Generate edge cases',
            desc: 'Deterministic rules create success, empty, null, 401, 403, 429, 500, slow, and network-failure scenarios — even without AI.',
          },
          {
            icon: ShieldCheck,
            title: 'Export real test assets',
            desc: 'Download MSW handlers, Vitest + React Testing Library templates, and Playwright e2e specs as a ZIP package.',
          },
        ].map((f) => {
          const Icon = f.icon
          return (
            <div key={f.title} className="bg-surface border border-border rounded-xl p-6">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-ink mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          )
        })}
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-xs text-muted">
        Payload Bench — Built for frontend developers who test real-world API behavior.
      </footer>
    </div>
  )
}