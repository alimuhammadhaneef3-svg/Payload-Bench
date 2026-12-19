import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, FolderKanban, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import Button from '../components/ui/Button'
import ProjectModal from './ProjectModal'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) setProjects(data)
    setLoading(false)
  }

  const handleProjectClick = async (projectId) => {
    const { data } = await supabase
      .from('api_specs')
      .select('id')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(1)

    if (data && data.length > 0) {
      navigate(`/app/projects/${projectId}/apis/${data[0].id}`)
    } else {
      navigate(`/app/projects/${projectId}/import`)
    }
  }

  const handleProjectCreated = (newProject) => {
    setProjects([newProject, ...projects])
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Projects</h1>
          <p className="text-sm text-muted mt-1">Manage your API scenario workspaces and imported specifications.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          New Project
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted text-sm">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-16 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-1">No projects yet</h3>
          <p className="text-sm text-muted max-w-sm mx-auto mb-6">
            Create your first project to import an OpenAPI specification and design frontend resilience tests.
          </p>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => handleProjectClick(project.id)}
              className="group bg-surface border border-border rounded-xl p-6 shadow-xs hover:shadow-md hover:border-primary/40 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-canvas border border-border flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-canvas text-muted border border-border">
                    Open →
                  </span>
                </div>
                <h3 className="font-semibold text-ink text-base mb-1 group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                <p className="text-sm text-muted line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border flex items-center gap-1.5 text-xs text-muted">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(project.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  )
}