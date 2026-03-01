'use client'

import { LayoutDashboard, User, Map, Target, MessageSquare, Menu, X, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export type ViewType = 'dashboard' | 'profile' | 'roadmap' | 'skillgap' | 'interview'

interface SidebarProps {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  collapsed: boolean
  onToggleCollapse: () => void
  profileComplete: boolean
}

const navItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'profile', label: 'Profile', icon: <User className="h-5 w-5" /> },
  { id: 'roadmap', label: 'Roadmap', icon: <Map className="h-5 w-5" /> },
  { id: 'skillgap', label: 'Skill Gaps', icon: <Target className="h-5 w-5" /> },
  { id: 'interview', label: 'Mock Interview', icon: <MessageSquare className="h-5 w-5" /> },
]

export default function Sidebar({ currentView, onNavigate, collapsed, onToggleCollapse, profileComplete }: SidebarProps) {
  return (
    <aside
      className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-all duration-300 glass-sidebar ${collapsed ? 'w-16' : 'w-64'}`}
    >
      <div className="flex items-center justify-between p-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
              <Compass className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-foreground tracking-tight">CareerPath AI</h1>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">WTW Internal</Badge>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary mx-auto">
            <Compass className="h-5 w-5 text-primary-foreground" />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className={`h-8 w-8 shrink-0 ${collapsed ? 'mx-auto mt-2' : ''}`}
        >
          {collapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
        </Button>
      </div>

      <Separator className="mx-3 w-auto" />

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = currentView === item.id
          const isDisabled = !profileComplete && (item.id === 'roadmap' || item.id === 'skillgap' || item.id === 'interview')
          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && onNavigate(item.id)}
              disabled={isDisabled}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-accent'} ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'} ${collapsed ? 'justify-center px-2' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="p-3 mt-auto">
        <Separator className="mb-3" />
        <div className={`flex items-center gap-3 px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center shrink-0">
            <User className="h-4 w-4 text-accent-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Career Explorer</p>
              <p className="text-xs text-muted-foreground truncate">
                {profileComplete ? 'Profile complete' : 'Setup needed'}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
