import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'

const features = [
  {
    title: 'OpenAPI Import & Validation',
    desc: 'Supports OpenAPI 3.x JSON and YAML. Extracts paths, HTTP methods, parameters, schemas, and documented response codes.',
  },
  {
    title: 'API Explorer',
    desc: 'Browse every endpoint in your specification with method badges, descriptions, request parameters, and formatted JSON schemas.',
  },
  {
    title: 'Live API Console',
    desc: 'Send real requests directly from the browser with custom headers, JSON body, and timing. Clear CORS error reporting.',
  },
  {
    title: 'Deterministic Scenario Engine',
    desc: 'Generates success, empty, null, validation, auth, rate-limit, server-error, slow, and network-failure scenarios.',
  },
  {
    title: 'Scenario Editor & Coverage Matrix',
    desc: 'Edit status codes, headers, bodies, and delays. See which endpoints cover which resilience categories.',
  },
  {
    title: 'Test Asset Generation',
    desc: 'Produce MSW handlers, Vitest + React Testing Library tests, and Playwright e2e templates, downloadable as a ZIP.',
  },
]

export default function Features() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-border bg-surface sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
              PB
            </div>
            <span className="font-bold text-base">Payload Bench</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold tracking-tight mb-3">Features</h1>
        <p className="text-muted text-sm mb-10 max-w-2xl">
          A focused workbench for preparing frontend applications for real-world API behavior — not just the happy path.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-surface border border-border rounded-xl p-6">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <h2 className="font-semibold text-ink">{f.title}</h2>
              </div>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-primary-hover"
          >
            Try Payload Bench free
          </Link>
        </div>
      </main>
    </div>
  )
}