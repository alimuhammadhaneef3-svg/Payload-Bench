import { useEffect, useState } from 'react'
import { BarChart3, Cpu, FileCode2, FolderKanban, Activity } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

export default function Usage() {
  const [data, setData] = useState({
    projects: 0,
    specs: 0,
    scenarios: 0,
    generations: 0,
    aiRequests: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [{ count: projects }, { count: specs }, { count: scenarios }, { count: generations }, { count: aiRequests }] = await Promise.all([
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('api_specs').select('*', { count: 'exact', head: true }),
      supabase.from('scenarios').select('*', { count: 'exact', head: true }),
      supabase.from('generation_runs').select('*', { count: 'exact', head: true }),
      supabase.from('usage_events').select('*', { count: 'exact', head: true }).eq('event_type', 'ai_scenario_generation'),
    ])
    setData({
      projects: projects || 0,
      specs: specs || 0,
      scenarios: scenarios || 0,
      generations: generations || 0,
      aiRequests: aiRequests || 0,
    })
    setLoading(false)
  }

  const cards = [
    { label: 'Projects', value: data.projects, icon: FolderKanban },
    { label: 'API Specs', value: data.specs, icon: FileCode2 },
    { label: 'Scenarios', value: data.scenarios, icon: BarChart3 },
    { label: 'Generations', value: data.generations, icon: Cpu },
    { label: 'AI Requests', value: data.aiRequests, icon: Activity },
  ]

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Usage & Limits</h1>
        <p className="text-sm text-muted mt-1">
          Application-level usage counts from your database ledger. Provider limits are separate.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="bg-surface border border-border rounded-xl p-5">
              <div className="flex items-center justify-between text-muted mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide">{c.label}</span>
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-ink">{loading ? '—' : c.value}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}