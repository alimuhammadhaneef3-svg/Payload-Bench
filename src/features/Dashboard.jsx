import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, FileCode2, FlaskConical, ArrowRight, Plus } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, specs: 0, scenarios: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    const [{ count: projects }, { count: specs }, { count: scenarios }] = await Promise.all([
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('api_specs').select('*', { count: 'exact', head: true }),
      supabase.from('scenarios').select('*', { count: 'exact', head: true }),
    ])
    setStats({
      projects: projects || 0,
      specs: specs || 0,
      scenarios: scenarios || 0,
    })
    setLoading(false)
  }

  const steps = [
    {
      step: '01',
      title: 'Create a project',
      desc: 'Set up a workspace for your API endpoints.',
      link: '/app/projects',
      cta: 'Go to Projects',
    },
    {
      step: '02',
      title: 'Import OpenAPI spec',
      desc: 'Paste a JSON or YAML OpenAPI 3.x specification.',
      link: '/app/projects',
      cta: 'Import Spec',
    },
    {
      step: '03',
      title: 'Generate & Export tests',
      desc: 'Create resilience scenarios, MSW handlers, Vitest & Playwright files.',
      link: '/app/projects',
      cta: 'Open Explorer',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-sm">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-slate-200 mb-4">
            API Scenario & Testing Workbench
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Design API scenarios. Catch frontend failures.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            Import your OpenAPI specification, test real API responses, generate edge-case scenarios, and export production-ready MSW, Vitest, and Playwright test files.
          </p>
          <Link
            to="/app/projects"
            className="inline-flex items-center gap-2 bg-white text-slate-900 px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Start a New Project
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-surface border border-border rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wide">Projects</span>
            <FolderKanban className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold text-ink">{loading ? '—' : stats.projects}</div>
          <p className="text-xs text-muted mt-1">Active API workspaces</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wide">API Specs</span>
            <FileCode2 className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold text-ink">{loading ? '—' : stats.specs}</div>
          <p className="text-xs text-muted mt-1">Imported OpenAPI documents</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted mb-2">
            <span className="text-xs font-semibold uppercase tracking-wide">Scenarios</span>
            <FlaskConical className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold text-ink">{loading ? '—' : stats.scenarios}</div>
          <p className="text-xs text-muted mt-1">Generated edge-case tests</p>
        </div>
      </div>

      {/* Workflow Steps */}
      <div>
        <h2 className="text-lg font-semibold text-ink mb-4">How Payload Bench works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((s) => (
            <div key={s.step} className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-primary mb-2">STEP {s.step}</div>
                <h3 className="font-semibold text-ink mb-1">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </div>
              <Link
                to={s.link}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                {s.cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}