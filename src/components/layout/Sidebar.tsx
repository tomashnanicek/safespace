import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Sun, Moon, ListTodo, Activity, Film, Utensils,
  Heart, Clock, BarChart3, FileText, Brain, MessageCircle
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { AuthButton } from '../AuthButton'

type NavItem = { to: string; label: string; icon: ComponentType<{ size?: number }> }
type NavEntry = NavItem | { type: 'divider' }

const items: NavEntry[] = [
  { to: '/', label: 'Dnes', icon: LayoutDashboard },
  { to: '/morning', label: 'Ráno', icon: Sun },
  { to: '/evening', label: 'Večer', icon: Moon },
  { type: 'divider' },
  { to: '/todos', label: 'Úkoly', icon: ListTodo },
  { to: '/activities', label: 'Aktivity', icon: Activity },
  { to: '/movies', label: 'Filmy', icon: Film },
  { to: '/meals', label: 'Krabičky', icon: Utensils },
  { to: '/wellbeing', label: 'Wellbeing', icon: Heart },
  { type: 'divider' },
  { to: '/overthinking', label: 'Pára z hlavy', icon: Brain },
  { to: '/chat', label: 'Kotva', icon: MessageCircle },
  { type: 'divider' },
  { to: '/deadlines', label: 'Deadlines', icon: Clock },
  { type: 'divider' },
  { to: '/reports', label: 'Reporty', icon: BarChart3 },
  { to: '/therapy', label: 'Pro terapeutku', icon: FileText },
]

export function Sidebar() {
  return (
    <aside className="hidden md:flex w-56 flex-col border-r border-[#27272A] bg-[#09090B] h-full">
      <div className="p-5 text-xl font-semibold tracking-tight">SafeSpace</div>
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-4">
        {items.map((item, i) => {
          if ('type' in item && item.type === 'divider') {
            return <div key={`d-${i}`} className="my-2 border-t border-[#27272A]" />
          }
          const { to, label, icon: Icon } = item as NavItem
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#18181B] text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-[#18181B]/60'
                )
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          )
        })}
      </nav>
      <AuthButton />
    </aside>
  )
}
