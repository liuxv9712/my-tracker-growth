import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Sparkles,
  Target,
  Trophy,
  CalendarHeart,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/skills', icon: Sparkles, label: '技能' },
  { to: '/goals', icon: Target, label: '目标' },
  { to: '/achievements', icon: Trophy, label: '成就' },
  { to: '/year-review', icon: CalendarHeart, label: '年终回顾' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col border-r border-border/50 bg-sidebar transition-all duration-300 ease-out",
        collapsed ? "w-[68px]" : "w-[220px]"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-3 px-4 h-16 border-b border-border/50", collapsed && "justify-center")}>
        <div className="w-8 h-8 rounded-lg gradient-amber flex items-center justify-center flex-shrink-0">
          <TrendingUp size={18} className="text-card" />
        </div>
        {!collapsed && (
          <span className="font-bold text-base gradient-amber-text whitespace-nowrap">
            GrowthPath
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 p-3 mt-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-active text-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-foreground",
                collapsed && "justify-center px-0"
              )}
            >
              <item.icon
                size={20}
                className={cn(
                  "flex-shrink-0 transition-colors",
                  isActive && "text-amber"
                )}
              />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-border/50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-hover transition-all duration-200"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span>收起</span>}
        </button>
      </div>
    </aside>
  )
}
