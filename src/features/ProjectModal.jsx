import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Button from '../components/ui/Button'

export default function ProjectModal({ isOpen, onClose, onProjectCreated }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('You must be logged in.')
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('projects')
      .insert([{ name, description, owner_id: user.id }])
      .select()

    if (error) {
      setError(error.message)
    } else {
      setName('')
      setDescription('')
      onProjectCreated(data[0])
      onClose()
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-surface rounded-2xl p-6 w-full max-w-md shadow-xl border border-border">
        <h2 className="text-lg font-semibold text-ink mb-1">Create New Project</h2>
        <p className="text-xs text-muted mb-5">Add a new API workspace to Payload Bench.</p>

        {error && (
          <div className="mb-4 text-sm text-danger bg-danger/10 border border-danger/20 p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              required
              placeholder="e.g., Order Management API"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-border rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              rows={3}
              placeholder="Frontend testing for the orders dashboard..."
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-3">
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}