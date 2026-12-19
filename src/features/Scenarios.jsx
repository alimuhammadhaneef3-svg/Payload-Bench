import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Sparkles, ArrowLeft, BarChart3, FileCode2, Play } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { generateScenariosForEndpoint } from '../lib/scenarioEngine.js'
import Button from '../components/ui/Button'

const METHOD_COLORS = {
  GET: 'bg-emerald-600 text-white',
  POST: 'bg-blue-600 text-white',
  PUT: 'bg-amber-600 text-white',
  PATCH: 'bg-amber-600 text-white',
  DELETE: 'bg-red-600 text-white',
}

export default function Scenarios() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [selectedSpec, setSelectedSpec] = useState(null)
  const [endpoints, setEndpoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [savedScenarios, setSavedScenarios] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchSpecs()
  }, [projectId])

  const fetchSpecs = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('api_specs')
      .select('*')
      .eq('project_id', projectId)

    if (!error && data && data.length > 0) {
      setSelectedSpec(data[0])
      extractEndpoints(data[0])
      fetchSavedScenarios(data[0].id)
    }
    setLoading(false)
  }

  const fetchSavedScenarios = async (specId) => {
    const { data, error } = await supabase
      .from('scenarios')
      .select('*')
      .eq('api_spec_id', specId)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setSavedScenarios(data)
    }
  }

  const extractEndpoints = (spec) => {
    const doc = spec.specification_document
    const paths = doc.paths || {}
    const eps = []

    Object.entries(paths).forEach(([path, methods]) => {
      Object.entries(methods).forEach(([method, details]) => {
        if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
          eps.push({
            method: method.toUpperCase(),
            path,
            operation: details,
          })
        }
      })
    })

    setEndpoints(eps)
  }

  const handleGenerate = async (endpoint) => {
    setGenerating(true)
    setError(null)

    try {
      const generated = generateScenariosForEndpoint(endpoint, endpoint.operation)

      const rowsToInsert = generated.map((s) => ({
        ...s,
        project_id: projectId,
        api_spec_id: selectedSpec.id,
      }))

      const { data, error } = await supabase
        .from('scenarios')
        .insert(rowsToInsert)
        .select()

      if (error) throw error

      setSavedScenarios((prev) => [...data, ...prev])
    } catch (err) {
      setError(err.message || 'Failed to generate scenarios.')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) return <div className="p-8 text-muted text-sm">Loading scenarios...</div>

  if (!selectedSpec) {
    return (
      <div className="bg-surface border border-border rounded-2xl p-12 text-center max-w-lg mx-auto mt-12">
        <h1 className="text-xl font-semibold text-ink mb-2">No API specification found</h1>
        <p className="text-sm text-muted mb-5">Import an OpenAPI spec first to generate scenarios.</p>
        <Button onClick={() => navigate(`/app/projects/${projectId}/import`)}>
          Import OpenAPI Spec
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Scenario Studio</h1>
          <p className="text-sm text-muted mt-1">
            Deterministic scenario generation from <span className="font-medium text-ink">{selectedSpec.name}</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/app/projects/${projectId}/generate`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Generate Tests
          </Link>
          <Link
            to={`/app/projects/${projectId}/coverage`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface border border-border text-ink text-xs font-medium hover:bg-canvas transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Coverage Matrix
          </Link>
          <Link
            to={`/app/projects/${projectId}/apis/${selectedSpec.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-muted hover:text-ink text-xs font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Explorer
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-danger/10 border border-danger/20 text-danger text-sm rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl p-6 shadow-xs space-y-3">
        <h2 className="text-sm font-semibold text-ink mb-3">Endpoints</h2>
        {endpoints.map((ep, idx) => (
          <div key={idx} className="flex items-center justify-between border border-border rounded-xl p-4 hover:border-primary/40 transition-colors">
            <div className="flex items-center gap-3">
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md font-mono ${METHOD_COLORS[ep.method] || 'bg-ink text-white'}`}>
                {ep.method}
              </span>
              <span className="text-sm font-mono font-medium text-ink">{ep.path}</span>
            </div>
            <Button size="sm" onClick={() => handleGenerate(ep)} disabled={generating}>
              <Sparkles className="w-3.5 h-3.5" />
              {generating ? 'Generating...' : 'Generate Scenarios'}
            </Button>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-ink">Generated Scenarios</h2>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
            {savedScenarios.length} total
          </span>
        </div>

        {savedScenarios.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">No scenarios yet. Click "Generate Scenarios" on an endpoint above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedScenarios.map((sc) => (
              <Link
                key={sc.id}
                to={`/app/projects/${projectId}/scenarios/${sc.id}`}
                className="block border border-border rounded-xl p-4 hover:border-primary/50 hover:shadow-xs transition-all bg-surface"
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-semibold text-sm text-ink">{sc.scenario_name}</span>
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    sc.network_error ? 'bg-danger/10 text-danger' :
                    sc.response_status >= 200 && sc.response_status < 300 ? 'bg-success/10 text-success' :
                    sc.response_status >= 400 && sc.response_status < 500 ? 'bg-warning/10 text-warning' :
                    'bg-danger/10 text-danger'
                  }`}>
                    {sc.network_error ? 'NETWORK' : sc.response_status}
                  </span>
                </div>
                <p className="text-xs text-muted mb-2">{sc.description}</p>
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <span className="font-mono">{sc.http_method} {sc.endpoint_path}</span>
                  <span>·</span>
                  <span className="capitalize">{sc.category.replace('_', ' ')}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}