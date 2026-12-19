import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function LiveApiConsole() {
  const { projectId } = useParams()
  const navigate = useNavigate()

  const [method, setMethod] = useState('GET')
  const [baseUrl, setBaseUrl] = useState('https://api.example.com')
  const [path, setPath] = useState('/orders')
  const [headers, setHeaders] = useState('{\n  "Authorization": "Bearer YOUR_TOKEN"\n}')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState(null)
  const [error, setError] = useState(null)

  const handleSend = async () => {
    setLoading(true)
    setError(null)
    setResponse(null)

    const startTime = performance.now()
    try {
      // Parse headers safely
      let parsedHeaders = {}
      if (headers.trim()) {
        try {
          parsedHeaders = JSON.parse(headers)
        } catch (e) {
          throw new Error('Invalid JSON in headers')
        }
      }

      const fetchOptions = {
        method,
        headers: parsedHeaders,
        // Avoid sending body on GET/HEAD
        ...(method !== 'GET' && method !== 'HEAD' && body.trim() ? { body } : {}),
      }

      const fullUrl = `${baseUrl.replace(/\/$/, '')}${path}`
      const res = await fetch(fullUrl, fetchOptions)
      const durationMs = Math.round(performance.now() - startTime)

      // Read response text to also support non-JSON responses
      const text = await res.text()
      let parsedBody
      try {
        parsedBody = text ? JSON.parse(text) : null
      } catch {
        parsedBody = text
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: Object.fromEntries(res.headers.entries()),
        body: parsedBody,
        durationMs,
        timestamp: new Date().toLocaleTimeString(),
      })
    } catch (err) {
      setError(err.message || 'Request failed (could be a CORS error or network failure)')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Live API Console</h1>
          <p className="text-sm text-ink/70">Send real browser requests and inspect responses.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate(`/app/projects/${projectId}/import`)}>
          ← Import Spec
        </Button>
      </div>

      {/* Request Editor */}
      <div className="bg-surface border border-border rounded-lg p-6 space-y-4">
        <div className="flex gap-3">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary"
          >
            <option>GET</option>
            <option>POST</option>
            <option>PUT</option>
            <option>PATCH</option>
            <option>DELETE</option>
          </select>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="Base URL (e.g. https://api.example.com)"
            className="border border-border rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:border-primary"
          />
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/endpoint"
            className="border border-border rounded-md px-3 py-2 text-sm font-mono w-56 focus:outline-none focus:border-primary"
          />
          <Button onClick={handleSend} disabled={loading}>
            {loading ? 'Sending...' : 'Send'}
          </Button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink/70 mb-1">
            Headers (JSON)
          </label>
          <textarea
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            className="w-full border border-border rounded-md p-3 font-mono text-xs h-28 focus:outline-none focus:border-primary"
            spellCheck={false}
          />
          <p className="text-xs text-ink/50 mt-1">
            Credentials stay in memory only. Do not paste production secrets.
          </p>
        </div>

        {['POST', 'PUT', 'PATCH'].includes(method) && (
          <div>
            <label className="block text-xs font-semibold text-ink/70 mb-1">
              Request Body (JSON)
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full border border-border rounded-md p-3 font-mono text-xs h-32 focus:outline-none focus:border-primary"
              placeholder='{ "name": "Order 1" }'
              spellCheck={false}
            />
          </div>
        )}
      </div>

      {/* Response Viewer */}
      {error && (
        <div className="bg-danger/10 border border-danger/20 text-danger rounded-lg p-4 text-sm">
          <strong>Request Error:</strong> {error}
          <p className="text-xs mt-1">
            Note: Browsers block cross-origin requests if the API does not send CORS headers. 
          </p>
        </div>
      )}

      {response && (
        <div className="bg-surface border border-border rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded text-white ${
                response.status >= 200 && response.status < 300 ? 'bg-success' :
                response.status >= 400 && response.status < 500 ? 'bg-warning' : 'bg-danger'
              }`}>
                {response.status} {response.statusText}
              </span>
              <span className="text-xs text-ink/60">Duration: {response.durationMs} ms</span>
              <span className="text-xs text-ink/60">Time: {response.timestamp}</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-ink/70 mb-1">Response Headers</h3>
            <pre className="bg-canvas border border-border rounded p-2 text-xs font-mono overflow-x-auto max-h-40">
              {JSON.stringify(response.headers, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-ink/70 mb-1">Response Body</h3>
            <pre className="bg-canvas border border-border rounded p-3 text-xs font-mono overflow-x-auto max-h-96">
              {typeof response.body === 'string'
                ? response.body
                : JSON.stringify(response.body, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}