import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import Button from '../components/ui/Button'

export default function ScenarioEditor() {
  const { projectId, scenarioId } = useParams()
  const navigate = useNavigate()
  const [scenario, setScenario] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    scenario_name: '',
    http_method: 'GET',
    endpoint_path: '',
    response_status: 200,
    response_headers: '{}',
    response_body: '{}',
    delay_ms: 0,
    network_error: false,
  })

  useEffect(() => {
    fetchScenario()
  }, [scenarioId])

  const fetchScenario = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('scenarios')
      .select('*')
      .eq('id', scenarioId)
      .single()

    if (error) {
      setError(error.message)
    } else {
      setScenario(data)
      setForm({
        scenario_name: data.scenario_name || '',
        http_method: data.http_method || 'GET',
        endpoint_path: data.endpoint_path || '',
        response_status: data.response_status ?? 200,
        response_headers: JSON.stringify(data.response_headers || {}, null, 2),
        response_body: JSON.stringify(data.response_body || {}, null, 2),
        delay_ms: data.delay_ms || 0,
        network_error: data.network_error || false,
      })
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    try {
      const headers = JSON.parse(form.response_headers)
      const body = JSON.parse(form.response_body)

      const { error } = await supabase
        .from('scenarios')
        .update({
          scenario_name: form.scenario_name,
          http_method: form.http_method,
          endpoint_path: form.endpoint_path,
          response_status: Number(form.response_status),
          response_headers: headers,
          response_body: body,
          delay_ms: Number(form.delay_ms),
          network_error: form.network_error,
          updated_at: new Date().toISOString(),
        })
        .eq('id', scenarioId)

      if (error) throw error
      navigate(`/app/projects/${projectId}/scenarios`)
    } catch (err) {
      setError(err.message || 'Failed to save. Ensure JSON is valid.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this scenario?')) return
    const { error } = await supabase.from('scenarios').delete().eq('id', scenarioId)
    if (error) {
      setError(error.message)
    } else {
      navigate(`/app/projects/${projectId}/scenarios`)
    }
  }

  if (loading) return <div className="p-8 text-ink/50">Loading scenario...</div>
  if (!scenario) return <div className="p-8">Scenario not found.</div>

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Edit Scenario</h1>
          <p className="text-sm text-ink/70">Modify response details and save.</p>
        </div>
        <Link to={`/app/projects/${projectId}/scenarios`} className="text-sm text-primary hover:underline">
          ← Back to Scenario Studio
        </Link>
      </div>

      {error && (
        <div className="p-3 bg-danger/10 border border-danger/20 text-danger text-sm rounded">
          {error}
        </div>
      )}

      <div className="bg-surface border border-border rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Scenario Name</label>
          <input
            type="text"
            value={form.scenario_name}
            onChange={(e) => setForm({ ...form, scenario_name: e.target.value })}
            className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Method</label>
            <select
              value={form.http_method}
              onChange={(e) => setForm({ ...form, http_method: e.target.value })}
              className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
            >
              <option>GET</option>
              <option>POST</option>
              <option>PUT</option>
              <option>PATCH</option>
              <option>DELETE</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Endpoint Path</label>
            <input
              type="text"
              value={form.endpoint_path}
              onChange={(e) => setForm({ ...form, endpoint_path: e.target.value })}
              className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Status Code</label>
            <input
              type="number"
              value={form.response_status}
              onChange={(e) => setForm({ ...form, response_status: e.target.value })}
              className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Delay (ms)</label>
            <input
              type="number"
              value={form.delay_ms}
              onChange={(e) => setForm({ ...form, delay_ms: e.target.value })}
              className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Response Headers (JSON)</label>
          <textarea
            value={form.response_headers}
            onChange={(e) => setForm({ ...form, response_headers: e.target.value })}
            className="w-full border border-border rounded-md p-3 font-mono text-xs h-24 focus:outline-none focus:border-primary"
            spellCheck={false}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Response Body (JSON)</label>
          <textarea
            value={form.response_body}
            onChange={(e) => setForm({ ...form, response_body: e.target.value })}
            className="w-full border border-border rounded-md p-3 font-mono text-xs h-48 focus:outline-none focus:border-primary"
            spellCheck={false}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.network_error}
            onChange={(e) => setForm({ ...form, network_error: e.target.checked })}
          />
          Simulate network failure
        </label>

        <div className="flex justify-between pt-4">
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => navigate(`/app/projects/${projectId}/scenarios`)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}