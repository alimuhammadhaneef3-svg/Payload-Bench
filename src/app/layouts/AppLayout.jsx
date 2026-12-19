import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  FlaskConical,
  Activity,
  LogOut,
} from 'lucide-react'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../features/auth/AuthContext.jsx'

export default function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [latestProjectId, setLatestProjectId] = useState(null)

  useEffect(() => {
    const fetchLatestProject = async () => {
      if (!user) return
      const { data } = await supabase
        .from('projects')
        .select('id')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
      if (data && data.length > 0) setLatestProjectId(data[0].id)
    }
    fetchLatestProject()
  }, [user])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const handleScenarioStudioClick = (e) => {
    e.preventDefault()
    if (latestProjectId) {
      navigate(`/app/projects/${latestProjectId}/scenarios`)
    } else {
      navigate('/app/projects')
    }
  }

  const links = [
    {
      path: '/app',
      label: 'Dashboard',
      icon: LayoutDashboard,
      isActive: location.pathname === '/app',
    },
    {
      path: '/app/projects',
      label: 'Projects',
      icon: FolderKanban,
      isActive:
        location.pathname === '/app/projects' ||
        location.pathname.includes('/import') ||
        location.pathname.includes('/apis/') ||
        location.pathname.includes('/live-api'),
    },
    {
      path: `/app/projects/${latestProjectId || ''}/scenarios`,
      label: 'Scenario Studio',
      icon: FlaskConical,
      onClick: handleScenarioStudioClick,
      isActive:
        location.pathname.includes('/scenarios') ||
        location.pathname.includes('/coverage') ||
        location.pathname.includes('/generate'),
    },
    {
      path: '/app/settings/usage',
      label: 'Usage & Limits',
      icon: Activity,
      isActive: location.pathname === '/app/settings/usage',
    },
  ]

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-border flex flex-col fixed inset-y-0 left-0 z-30">
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm shadow-sm">
            PB
          </div>
          <div>
            <div className="font-bold text-sm text-ink leading-tight">Payload Bench</div>
            <div className="text-[11px] text-muted">API Testing Workbench</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Workspace
          </div>
          {links.map((link, idx) => {
            const Icon = link.icon
            return (
              <Link
                key={idx}
                to={link.path}
                onClick={link.onClick}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  link.isActive
                    ? 'bg-primary/10 text-primary shadow-xs ring-1 ring-primary/15'
                    : 'text-muted hover:text-ink hover:bg-canvas'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="mb-3 px-3">
            <div className="text-xs font-medium text-ink truncate">{user?.email || 'Developer'}</div>
            <div className="text-[11px] text-muted">Free Workspace</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <header className="h-16 bg-surface border-b border-border px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="text-sm text-muted">Payload Bench / Workspace</div>
          <Link to="/app/projects" className="text-xs font-medium text-primary hover:underline">
            ← All Projects
          </Link>
        </header>

        <main className="flex-1 p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}