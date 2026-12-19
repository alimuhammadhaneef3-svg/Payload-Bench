import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

const METHOD_COLORS = {
  GET: 'bg-success text-white',
  POST: 'bg-primary text-white',
  PUT: 'bg-warning text-white',
  PATCH: 'bg-warning text-white',
  DELETE: 'bg-danger text-white',
}

export default function ApiExplorer() {
  const { projectId, specId } = useParams()
  const [spec, setSpec] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedEndpoint, setSelectedEndpoint] = useState(null)

  useEffect(() => {
    fetchSpec()
  }, [specId])

  const fetchSpec = async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('api_specs')
      .select('*')
      .eq('id', specId)
      .single()

    if (error) {
      setError(error.message)
    } else {
      setSpec(data)
    }
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-ink/50">Loading specification...</div>
  if (error) return <div className="p-8 text-danger">Error: {error}</div>
  if (!spec) return <div className="p-8">Spec not found.</div>

  const doc = spec.specification_document
  const paths = doc.paths || {}
  const endpoints = []

  Object.entries(paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, details]) => {
      if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
        endpoints.push({
          method: method.toUpperCase(),
          path,
          summary: details.summary || '',
          description: details.description || '',
          responses: details.responses || {},
          parameters: details.parameters || [],
          requestBody: details.requestBody || null,
        })
      }
    })
  })

  return (
    <div className="flex gap-6">
      {/* Left: Endpoint List */}
      <div className="w-1/3">
        <div className="mb-4">
          <h1 className="text-xl font-semibold text-ink">{doc.info?.title || spec.name}</h1>
          <p className="text-sm text-ink/70">Version {doc.info?.version || spec.openapi_version}</p>
          <div className="flex flex-wrap gap-4 mt-2">
            <Link to={`/app/projects/${projectId}/import`} className="text-xs text-primary hover:underline">
              ← Import another spec
            </Link>
            <Link to={`/app/projects/${projectId}/live-api`} className="text-xs text-primary font-medium hover:underline">
              Live API Console →
            </Link>
            <Link to={`/app/projects/${projectId}/scenarios`} className="text-xs text-primary font-medium hover:underline">
              Scenario Studio →
            </Link>
          </div>
        </div>

        <div className="space-y-2">
          {endpoints.length === 0 && (
            <p className="text-sm text-ink/50">No endpoints found in this specification.</p>
          )}
          {endpoints.map((ep, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedEndpoint(ep)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selectedEndpoint === ep
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-surface hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${METHOD_COLORS[ep.method] || 'bg-ink text-white'}`}>
                  {ep.method}
                </span>
                <span className="text-sm font-mono text-ink truncate">{ep.path}</span>
              </div>
              {ep.summary && <p className="text-xs text-ink/70">{ep.summary}</p>}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Endpoint Detail */}
      <div className="flex-1">
        {selectedEndpoint ? (
          <div className="bg-surface border border-border rounded-lg p-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className={`text-xs font-bold px-2 py-1 rounded ${METHOD_COLORS[selectedEndpoint.method]}`}>
                  {selectedEndpoint.method}
                </span>
                <span className="text-lg font-mono text-ink">{selectedEndpoint.path}</span>
              </div>

              {selectedEndpoint.description && (
                <p className="text-sm text-ink/70">{selectedEndpoint.description}</p>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink mb-2">Documented Responses</h3>
              <div className="space-y-4">
                {Object.entries(selectedEndpoint.responses).map(([status, details]) => (
                  <div key={status} className="border border-border rounded-md p-3 bg-canvas/50">
                    <div className="flex gap-2 text-sm mb-2">
                      <span className="font-mono font-bold text-ink">{status}</span>
                      <span className="text-ink/70">{details.description || 'No description'}</span>
                    </div>
                    {details.content && Object.entries(details.content).map(([mediaType, contentDetails]) => (
                      contentDetails.schema ? (
                        <div key={mediaType}>
                          <div className="text-xs font-semibold text-ink/50 mb-1">{mediaType} schema</div>
                          <pre className="bg-surface border border-border rounded p-2 text-xs font-mono overflow-x-auto">
                            {JSON.stringify(contentDetails.schema, null, 2)}
                          </pre>
                        </div>
                      ) : null
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {selectedEndpoint.parameters.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-ink mb-2">Parameters</h3>
                <div className="space-y-1">
                  {selectedEndpoint.parameters.map((param, i) => (
                    <div key={i} className="text-sm">
                      <span className="font-mono text-ink">{param.name}</span>
                      <span className="text-ink/50 ml-1">({param.in})</span>
                      {param.required && <span className="text-danger ml-1">*</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedEndpoint.requestBody && (
              <div>
                <h3 className="text-sm font-semibold text-ink mb-2">Request Body</h3>
                <pre className="bg-canvas border border-border rounded p-2 text-xs font-mono overflow-x-auto">
                  {JSON.stringify(selectedEndpoint.requestBody, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-lg p-12 text-center">
            <p className="text-sm text-ink/50">Select an endpoint to view its details.</p>
          </div>
        )}
      </div>
    </div>
  )
}