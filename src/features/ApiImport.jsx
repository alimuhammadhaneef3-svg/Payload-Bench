import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { load as loadYaml } from 'js-yaml'
import Button from '../components/ui/Button'

export default function ApiImport() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [jsonText, setJsonText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleImport = async () => {
    setLoading(true)
    setError(null)

    try {
      let parsedDoc
      let format = 'json'

      try {
        parsedDoc = JSON.parse(jsonText)
      } catch {
        parsedDoc = loadYaml(jsonText)
        format = 'yaml'
      }

      if (!parsedDoc.openapi && !parsedDoc.swagger) {
        throw new Error("Invalid specification: Missing 'openapi' or 'swagger' version field.")
      }

      const openapiVersion = parsedDoc.openapi || parsedDoc.swagger
      const name = parsedDoc.info?.title || 'Untitled API'

      const { data, error: dbError } = await supabase
        .from('api_specs')
        .insert([{
          project_id: projectId,
          name,
          specification_format: format,
          openapi_version: openapiVersion,
          specification_document: parsedDoc
        }])
        .select()
        .single()

      if (dbError) throw dbError

      navigate(`/app/projects/${projectId}/apis/${data.id}`)

    } catch (err) {
      setError(err.message || 'Failed to parse specification.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-2 text-ink">Import OpenAPI Specification</h1>
      <p className="text-sm text-ink/70 mb-6">Paste your JSON or YAML OpenAPI 3.x document below.</p>

      {error && (
        <div className="mb-4 p-3 bg-danger/10 border border-danger/20 text-danger text-sm rounded-md">
          {error}
        </div>
      )}

      <div className="bg-surface border border-border rounded-lg overflow-hidden mb-4">
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="w-full h-96 p-4 font-mono text-sm focus:outline-none resize-none"
          placeholder="Paste your OpenAPI JSON or YAML here..."
          spellCheck={false}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={() => navigate('/app/projects')}>
          Cancel
        </Button>
        <Button onClick={handleImport} disabled={!jsonText.trim() || loading}>
          {loading ? 'Parsing & Saving...' : 'Import Specification'}
        </Button>
      </div>
    </div>
  )
}