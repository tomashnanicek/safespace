import { useState, useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import { initialRecipes } from '../../data/mock'
import type { Recipe } from '../../types'
import { ShoppingCart, Plus, Trash2, Link as LinkIcon } from 'lucide-react'
import { uid } from '../../lib/utils'
import { parseRecipeFromUrl, isAiReady } from '../../lib/ai'

export function MealsPage() {
  const [recipes, setRecipes] = useSyncedStorage<Recipe[]>('safespace-recipes', initialRecipes)
  const [portions, setPortions] = useState<Record<string, number>>({})
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Recipe | null>(null)

  // form
  const [title, setTitle] = useState('')
  const [basePortions, setBasePortions] = useState(2)
  const [ingredientsText, setIngredientsText] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [importUrl, setImportUrl] = useState('')

  const shoppingList = useMemo(() => {
    const map = new Map<string, { amount: number; unit: string }>()
    recipes.forEach((r) => {
      const mult = (portions[r.id] ?? r.portions) / r.portions
      r.ingredients.forEach((ing) => {
        const key = `${ing.name}|${ing.unit}`
        const prev = map.get(key) ?? { amount: 0, unit: ing.unit }
        map.set(key, { amount: prev.amount + ing.amount * mult, unit: ing.unit })
      })
    })
    return Array.from(map.entries()).map(([key, val]) => {
      const [name] = key.split('|')
      return { name, ...val }
    })
  }, [recipes, portions])

  const parseIngredients = (text: string) => {
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        // jednoduchý parser: "300 g Kuřecí prsa" nebo "Kuřecí prsa - 300g"
        const match = line.match(/^(\d+(?:[.,]\d+)?)\s*([a-zá-ž]+)?\s+(.+)$/i) ||
                      line.match(/^(.+?)\s*[-–]\s*(\d+(?:[.,]\d+)?)\s*([a-zá-ž]+)?$/i)
        if (match) {
          if (match[3] && !match[1].match(/^\d/)) {
            // formát "název - množství jednotka"
            return { name: match[1].trim(), amount: parseFloat(match[2].replace(',', '.')), unit: match[3] || 'ks' }
          }
          return { name: match[3].trim(), amount: parseFloat(match[1].replace(',', '.')), unit: match[2] || 'ks' }
        }
        return { name: line, amount: 1, unit: 'ks' }
      })
  }

  const resetForm = () => {
    setTitle('')
    setBasePortions(2)
    setIngredientsText('')
    setSourceUrl('')
    setNotes('')
    setEditing(null)
    setShowForm(false)
  }

  const openEdit = (r: Recipe) => {
    setEditing(r)
    setTitle(r.title)
    setBasePortions(r.portions)
    setIngredientsText(r.ingredients.map(i => `${i.amount} ${i.unit} ${i.name}`).join('\n'))
    setSourceUrl(r.sourceUrl || '')
    setNotes(r.notes || '')
    setShowForm(true)
  }

  const save = () => {
    if (!title.trim()) return
    const ingredients = parseIngredients(ingredientsText)
    if (editing) {
      setRecipes(prev => prev.map(r => r.id === editing.id ? {
        ...r,
        title: title.trim(),
        portions: basePortions,
        ingredients,
        sourceUrl: sourceUrl.trim() || undefined,
        notes: notes.trim() || undefined,
      } : r))
    } else {
      const newItem: Recipe = {
        id: uid(),
        title: title.trim(),
        portions: basePortions,
        ingredients,
        sourceUrl: sourceUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        createdAt: new Date().toISOString(),
      }
      setRecipes(prev => [newItem, ...prev])
    }
    resetForm()
  }

  const remove = (id: string) => {
    if (!confirm('Opravdu smazat recept?')) return
    setRecipes(prev => prev.filter(r => r.id !== id))
  }

  // Jednoduchý "import" z URL – zatím jen uloží odkaz a nechá uživatele doplnit
  // (plný scraping vyžaduje backend kvůli CORS)
  const [importing, setImporting] = useState(false)

  const tryImport = async () => {
    if (!importUrl.trim()) return
    setImporting(true)
    try {
      const parsed = await parseRecipeFromUrl(importUrl.trim())
      if (parsed) {
        setTitle(parsed.title || '')
        setBasePortions(parsed.portions || 2)
        setIngredientsText(
          (parsed.ingredients || [])
            .map(i => `${i.amount} ${i.unit} ${i.name}`)
            .join('\n')
        )
        setSourceUrl(importUrl.trim())
        setNotes(parsed.notes || (parsed.steps ? parsed.steps.join('\n') : '') || '')
        setShowForm(true)
        setImportUrl('')
        if (!isAiReady) {
          alert('AI není nastavené – odkaz je uložený, suroviny doplň ručně (nebo nastav VITE_AI_API_KEY).')
        }
      } else {
        alert('Nepodařilo se načíst recept. Zkus to znovu nebo vyplň ručně.')
      }
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold tracking-tight">Krabičky & Recepty</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white text-black text-sm font-medium"
        >
          <Plus size={16} />
          Přidat recept
        </button>
      </div>

      {/* Import z URL */}
      <Card className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
        <LinkIcon size={18} className="text-zinc-500 shrink-0" />
        <input
          value={importUrl}
          onChange={e => setImportUrl(e.target.value)}
          placeholder="Vlož odkaz na recept (např. z webu)..."
          className="flex-1 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm w-full"
        />
        <button
          onClick={tryImport}
          disabled={importing}
          className="px-3 py-2 rounded-lg bg-[#27272A] text-sm hover:bg-[#3f3f46] whitespace-nowrap disabled:opacity-50"
        >
          {importing ? 'Načítám…' : 'Importovat'}
        </button>
      </Card>

      {showForm && (
        <Card className="space-y-3">
          <div className="font-medium">{editing ? 'Upravit recept' : 'Nový recept'}</div>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Název receptu"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-3">
            <div>
              <label className="text-xs text-zinc-500">Základní porce</label>
              <input
                type="number"
                min={1}
                value={basePortions}
                onChange={e => setBasePortions(Number(e.target.value))}
                className="w-24 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-zinc-500">Zdroj (URL)</label>
              <input
                value={sourceUrl}
                onChange={e => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500">Suroviny (každá na nový řádek, např. „300 g Kuřecí prsa“)</label>
            <textarea
              value={ingredientsText}
              onChange={e => setIngredientsText(e.target.value)}
              rows={5}
              className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm font-mono"
              placeholder={"300 g Kuřecí prsa\n150 g Rýže\n200 g Brokolice"}
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500">Poznámka</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">Uložit</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">Zrušit</button>
          </div>
        </Card>
      )}

      <div className="grid gap-4">
        {recipes.map((r) => {
          const current = portions[r.id] ?? r.portions
          const mult = current / r.portions
          return (
            <Card key={r.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">{r.title}</div>
                  <div className="text-sm text-zinc-500 mt-1">
                    Základ: {r.portions} porce
                    {r.sourceUrl && (
                      <> · <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">zdroj</a></>
                    )}
                  </div>
                  {r.notes && <div className="text-sm text-zinc-400 mt-1">{r.notes}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPortions(p => ({ ...p, [r.id]: Math.max(1, current - 1) }))}
                    className="w-8 h-8 rounded-lg bg-[#27272A] hover:bg-[#3f3f46]"
                  >−</button>
                  <span className="w-8 text-center font-medium">{current}</span>
                  <button
                    onClick={() => setPortions(p => ({ ...p, [r.id]: current + 1 }))}
                    className="w-8 h-8 rounded-lg bg-[#27272A] hover:bg-[#3f3f46]"
                  >+</button>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5 text-sm text-zinc-300">
                {r.ingredients.map((ing) => (
                  <li key={ing.name} className="flex justify-between">
                    <span>{ing.name}</span>
                    <span>{(ing.amount * mult).toFixed(0)} {ing.unit}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex gap-2">
                <button onClick={() => openEdit(r)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">Upravit</button>
                <button onClick={() => remove(r.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          )
        })}
      </div>

      <Card>
        <div className="flex items-center gap-2 font-medium mb-3">
          <ShoppingCart size={18} />
          Nákupní seznam
        </div>
        <ul className="space-y-2 text-sm">
          {shoppingList.map((item) => (
            <li key={item.name} className="flex justify-between border-b border-[#27272A] pb-2 last:border-0">
              <span>{item.name}</span>
              <span className="text-zinc-400">{item.amount.toFixed(0)} {item.unit}</span>
            </li>
          ))}
          {shoppingList.length === 0 && <li className="text-zinc-500">Žádné suroviny</li>}
        </ul>
      </Card>
    </div>
  )
}
