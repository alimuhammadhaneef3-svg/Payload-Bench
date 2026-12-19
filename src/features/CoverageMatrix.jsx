import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

const METHOD_COLORS = {
  GET: 'bg-emerald-600 text-white',
  POST: 'bg-blue-600 text-white',
  PUT: 'bg-amber-600 text-white',
  PATCH: 'bg-amber-600 text-white',
  DELETE: 'bg-red-600 text-white',
}

const REQUIRED_CATEGORIES = ['success', 'empty', 'auth_failure', 'server_error', 'slow_response']

export default function CoverageMatrix() {
  const { projectId } = useParams()
  const [spec, setSpec] = useState(null)
  const [scenarios, setScenarios] = useState([])
  const [loading, setLoading] = useState(true)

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
      const { data: scs } = await supabase
        .from('scenarios')
        .select('*')
        .eq('api_spec_id', specs[0].id)
      if (scs) setScenarios(scs)
    }
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-muted text-sm">Loading coverage...</div>
  if (!spec) return <div className="p-8 text-muted">No spec found.</div>

  const doc = spec.specification_document
  const paths = doc.paths || {}
  const endpoints = []

  Object.entries(paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method]) => {
      if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
        endpoints.push({ method: method.toUpperCase(), path })
      }
    })
  })

  const hasCategory = (method, path, category) =>
    scenarios.some(
      (s) => s.http_method === method && s.endpoint_path === path && s.category === category
    )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Coverage Matrix</h1>
          <p className="text-sm text-muted mt-1">
            Scenario coverage per endpoint (not executed tests or code coverage).
          </p>
        </div>
        <Link to={`/app/projects/${projectId}/scenarios`} className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" /> Scenario Studio
        </Link>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-canvas/70">
              <th className="text-left p-4 font-semibold text-ink">Endpoint</th>
              {REQUIRED_CATEGORIES.map((cat) => (
                <th key={cat} className="text-left p-4 font-semibold text-ink capitalize">
                  {cat.replace('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {endpoints.map((ep, idx) => (
              <tr key={idx} className="border-b border-border last:border-0 hover:bg-canvas/40">
                <td className="p-4">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded font-mono ${METHOD_COLORS[ep.method]}`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-ink font-medium">{ep.path}</span>
                  </div>
                </td>
                {REQUIRED_CATEGORIES.map((cat) => {
                  const covered = hasCategory(ep.method, ep.path, cat)
                  return (
                    <td key={cat} className="p-4">
                      {covered ? (
                        <span className="inline-flex items-center gap-1.5 text-success font-medium text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-danger font-medium text-xs">
                          <XCircle className="w-3.5 h-3.5" /> Missing
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}