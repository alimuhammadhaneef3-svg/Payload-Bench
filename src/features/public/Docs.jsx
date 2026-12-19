import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function Docs() {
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

      <main className="max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Documentation</h1>
          <p className="text-sm text-muted">Quick-start guide for using Payload Bench.</p>
        </div>

        <section className="bg-surface border border-border rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">1. Create a project</h2>
          <p className="text-sm text-muted leading-relaxed">
            After logging in, go to <strong>Projects</strong> and click <strong>New Project</strong>. Give it a name like "Orders API".
          </p>
        </section>

        <section className="bg-surface border border-border rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">2. Import an OpenAPI spec</h2>
          <p className="text-sm text-muted leading-relaxed">
            Paste an OpenAPI 3.x JSON or YAML document into the import editor. Payload Bench validates it, extracts endpoints, and saves the document.
          </p>
        </section>

        <section className="bg-surface border border-border rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">3. Explore & test endpoints</h2>
          <p className="text-sm text-muted leading-relaxed">
            Use the <strong>API Explorer</strong> to inspect response schemas. Use the <strong>Live API Console</strong> to send real browser requests and inspect actual responses.
          </p>
        </section>

        <section className="bg-surface border border-border rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">4. Generate scenarios</h2>
          <p className="text-sm text-muted leading-relaxed">
            Open <strong>Scenario Studio</strong> and click <strong>Generate Scenarios</strong> for an endpoint. You get success, empty, null, auth, rate-limit, server, slow, and network-failure scenarios.
          </p>
        </section>

        <section className="bg-surface border border-border rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold">5. Export tests</h2>
          <p className="text-sm text-muted leading-relaxed">
            Click <strong>Generate Tests</strong> to preview and download MSW handlers, Vitest/RTL tests, and Playwright specs in a single ZIP file.
          </p>
        </section>
      </main>
    </div>
  )
}