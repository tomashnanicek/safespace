import { Card } from '../../components/ui/Card'
import { Link } from 'react-router-dom'
import { Sun, Moon, BarChart3 } from 'lucide-react'

export function WellbeingPage() {
  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <h1 className="text-2xl font-semibold tracking-tight">Wellbeing</h1>
      <p className="text-zinc-400 text-sm">
        Hlavní tracking teď běží přes Ranní a Večerní report. Tady najdeš rychlé odkazy.
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/morning">
          <Card className="hover:border-zinc-600 transition flex items-center gap-3 h-full">
            <Sun size={20} className="text-amber-400" />
            <div>
              <div className="font-medium">Ranní report</div>
              <div className="text-xs text-zinc-500">Energie, focus, spánek</div>
            </div>
          </Card>
        </Link>
        <Link to="/evening">
          <Card className="hover:border-zinc-600 transition flex items-center gap-3 h-full">
            <Moon size={20} className="text-indigo-400" />
            <div>
              <div className="font-medium">Večerní report</div>
              <div className="text-xs text-zinc-500">ADHD realita dne + tagy</div>
            </div>
          </Card>
        </Link>
        <Link to="/reports">
          <Card className="hover:border-zinc-600 transition flex items-center gap-3 h-full">
            <BarChart3 size={20} className="text-violet-400" />
            <div>
              <div className="font-medium">Historie & průměry</div>
              <div className="text-xs text-zinc-500">Vzorce a srovnání</div>
            </div>
          </Card>
        </Link>
      </div>

      <Card>
        <div className="font-medium mb-3">Dobíjecí aktivity</div>
        <ul className="space-y-2 text-sm text-zinc-300">
          <li>• 20 min procházka bez telefonu</li>
          <li>• Studená sprcha</li>
          <li>• 10 min dechové cvičení</li>
          <li>• Čaj + kniha</li>
          <li>• Krátký power nap (15–20 min)</li>
        </ul>
      </Card>
    </div>
  )
}
