/**
 * AI helpers
 * ----------
 * Pro produkci potřebuješ API klíč (OpenAI / xAI / Anthropic)
 * a ideálně malý backend (kvůli CORS a bezpečnosti klíče).
 *
 * Teď: lokální stuby + připravené funkce.
 * Až bude .env s VITE_AI_API_KEY + volitelně VITE_AI_BASE_URL,
 * můžeš napojit reálné volání.
 */

const AI_KEY = import.meta.env.VITE_AI_API_KEY as string | undefined
const AI_BASE = (import.meta.env.VITE_AI_BASE_URL as string | undefined) || 'https://api.openai.com/v1'

export const isAiReady = Boolean(AI_KEY)

/** Parsování receptu z URL – v prohlížeči CORS často blokuje. Ideálně přes backend. */
export async function parseRecipeFromUrl(url: string): Promise<{
  title: string
  portions: number
  ingredients: { name: string; amount: number; unit: string }[]
  steps?: string[]
  notes?: string
} | null> {
  if (!isAiReady) {
    // Fallback bez AI – jen vrátí odkaz jako poznámku
    return {
      title: 'Recept z odkazu (doplň ručně)',
      portions: 2,
      ingredients: [],
      notes: `Zdroj: ${url}\n\nAI není nastavené. Doplň suroviny ručně, nebo nastav VITE_AI_API_KEY.`,
    }
  }

  // Ukázka promptu – reálné volání vyžaduje backend proxy
  const prompt = `Z této URL receptu vytáhni strukturovaná data jako JSON:
{
  "title": "...",
  "portions": number,
  "ingredients": [{"name":"...","amount":number,"unit":"..."}],
  "steps": ["..."],
  "notes": "..."
}
URL: ${url}
Jen JSON, nic jiného.`

  try {
    const res = await fetch(`${AI_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      }),
    })
    if (!res.ok) throw new Error(await res.text())
    const data = await res.json()
    const content = data.choices?.[0]?.message?.content || ''
    const json = JSON.parse(content.replace(/```json|```/g, '').trim())
    return json
  } catch (e) {
    console.error('parseRecipeFromUrl', e)
    return null
  }
}

/** Obecný AI chat – pro Kotvu / reporty */
export async function aiChat(messages: { role: 'user' | 'assistant' | 'system'; content: string }[]): Promise<string> {
  if (!isAiReady) {
    return 'AI není nastavené. Přidej VITE_AI_API_KEY do .env (a ideálně backend proxy).'
  }
  try {
    const res = await fetch(`${AI_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.6,
      }),
    })
    if (!res.ok) throw new Error(await res.text())
    const data = await res.json()
    return data.choices?.[0]?.message?.content || 'Bez odpovědi'
  } catch (e) {
    console.error('aiChat', e)
    return 'Nepodařilo se spojit s AI. Zkus to znovu později.'
  }
}
