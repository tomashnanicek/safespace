import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ListTodo, Moon, Brain, MoreHorizontal } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useState } from 'react'
import { Link } from 'react-router-dom'

const mainItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dnes' },
  { to: '/todos', icon: ListTodo, label: 'Úkoly' },
  { to: '/evening', icon: Moon, label: 'Večer' },
  { to: '/overthinking', icon: Brain, label: 'Pára' },
]

const moreItems = [
  { to: '/morning', label: 'Ráno' },
  { to: '/activities', label: 'Aktivity' },
  { to: '/movies', label: 'Filmy' },
  { to: '/meals', label: 'Krabičky' },
  { to: '/wellbeing', label: 'Wellbeing' },
  { to: '/overthinking', label: 'Pára z hlavy' },
  { to: '/chat', label: 'Kotva' },
  { to: '/deadlines', label: 'Deadlines' },
  { to: '/reports', label: 'Reporty' },
  { to: '/therapy', label: 'Pro terapeutku' },
]

export function BottomNav() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {open && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div
            className="absolute bottom-24 left-3 right-3 rounded-2xl border border-[#27272A] bg-[#18181B] p-3 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="grid grid-cols-3 gap-2">
              {moreItems.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="text-center text-xs py-3 rounded-xl bg-[#27272A]/60 text-zinc-300 hover:bg-[#3f3f46]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 safe-bottom">
        <div className="mx-3 mb-3 rounded-2xl border border-[#27272A]/80 bg-[#18181B]/70 backdrop-blur-xl shadow-2xl">
          <div className="flex justify-around py-2">
            {mainItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-0.5 px-2 py-1.5 text-[10px] font-medium transition-colors',
                    isActive ? 'text-white' : 'text-zinc-500'
                  )
                }
              >
                <Icon size={20} strokeWidth={1.75} />
                <span>{label}</span>
              </NavLink>
            ))}
            <button
              onClick={() => setOpen(o => !o)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 py-1.5 text-[10px] font-medium',
                open ? 'text-white' : 'text-zinc-500'
              )}
            >
              <MoreHorizontal size={20} strokeWidth={1.75} />
              <span>Více</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  )
}
