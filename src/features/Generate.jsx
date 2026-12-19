import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Download, Copy, Check, FileCode2, History } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import {
  generateMswHandlers,
  generateVitestTests,
  generatePlaywrightTests,
} from '../lib/codeGenerators.js'
import Button from '../components/ui/Button'
import JSZip from 'jszip'

export default function Generate() {
  const { projectId } = useParams()
  const [spec, setSpec] = useState(null)
  const [scenarios, setScenarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('msw')
  const [generated, setGenerated] = useState(null)
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetchData()
  }, [projectId])

  const fetchData = async () => {
    setLoading(true)
    const { data: specs } = await supabase
      .from('api_specs')
      .select('*')
      .eq('project_id', projectId)

    if (specs && specs.length > 0) {
      setSpec(specs[0])
      const [{ data: scs }, { data: runs }] = await Promise.all([
        supabase.from('scenarios').select('*').eq('api_spec_id', specs[0].id),
        supabase.from('generation_runs')
          .select('*')
          .eq('project_id', projectId)
          .order('created_at', { ascending: false })
          .limit(10),
      ])
      if (scs) setScenarios(scs)
      if (runs) setHistory(runs)
    }
    setLoading(false)
  }

  const handleGenerate = async () => {
    if (!spec) return
    const gen = {
      msw: generateMswHandlers(spec, scenarios),
      vitest: generateVitestTests(spec, scenarios),
      playwright: generatePlaywrightTests(spec, scenarios),
    }
    setGenerated(gen)

    // Log generation run
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('generation_runs').insert([{
        project_id: projectId,
        generation_type: 'tests_export',
        provider: 'deterministic',
        status: 'completed',
        created_by: user.id,
      }])
      await supabase.from('usage_events').insert([{
        owner_id: user.id,
        event_type: 'test_generation',
        provider: 'deterministic',
        request_count: 1,
      }])
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleDownloadZip = async () => {
    if (!generated) return
    const zip = new JSZip()

    zip.file('msw/handlers.js', generated.msw)
    zip.file('tests/vitest/scenarios.test.jsx', generated.vitest)
    zip.file('tests/playwright/e2e.spec.js', generated.playwright)
    zip.file('README.md', `# Payload Bench Assets\nSpec: ${spec.name}\nScenarios: ${scenarios.length}`)

    const blob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'payload-bench-test-assets.zip'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div className="p-8 text-muted text-sm">Loading...</div>
  if (!spec) return <div className="p-8 text-muted">No spec found.</div>

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Test Generation</h1>
          <p className="text-sm text-muted mt-1">
            Export production-ready MSW, Vitest, and Playwright assets.
          </p>
        </div>
        <Link to={`/app/projects/${projectId}/scenarios`} className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" /> Scenario Studio
        </Link>
      </div>

      <div className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">{spec.name}</div>
            <div className="text-xs text-muted">{scenarios.length} scenarios ready</div>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Button onClick={handleGenerate} disabled={scenarios.length === 0}>
            Generate Files
          </Button>
          {generated && (
            <Button variant="secondary" onClick={handleDownloadZip}>
              <Download className="w-4 h-4" /> Download ZIP
            </Button>
          )}
        </div>
      </div>

      {generated && (
        <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 bg-slate-900">
            <div className="flex gap-2">
              {['msw', 'vitest', 'playwright'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                    activeTab === tab ? 'bg-primary text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => handleCopy(generated[activeTab])}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-100 overflow-x-auto max-h-[450px]">
            {generated[activeTab]}
          </pre>
        </div>
      )}

      {/* Generation History */}
      <div className="bg-surface border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-muted" />
          <h2 className="text-sm font-semibold text-ink">Generation History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-muted">No generations yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="flex justify-between text-xs border border-border rounded-lg px-3 py-2">
                <span className="font-medium text-ink">{h.generation_type}</span>
                <span className="text-muted">{new Date(h.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}