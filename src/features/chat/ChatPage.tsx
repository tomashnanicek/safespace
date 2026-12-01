import { useState, useRef, useEffect } from 'react'
import { Card } from '../../components/ui/Card'
import { MessageCircle, Send } from 'lucide-react'

type Msg = { role: 'user' | 'bot'; text: string }

const QUICK = [
  'Jsem zaseklý a nevím, čím začít',
  'Hlava mi jede a overthinkuju',
  'Nemám energii, ale mám výčitky',
  'Potřebuju se uklidnit',
  'Dal jsem se zase na poslední místo',
]

function reply(input: string): string {
  const t = input.toLowerCase()

  if (t.includes('zasekl') || t.includes('začít') || t.includes('paralýza')) {
    return 'OK. Jedna věc teď: vyber úplně nejmenší krok, který trvá do 5 minut. Ne celý úkol – jen první pohyb. Co by to mohlo být?\n\nAž to uděláš, můžeš se vrátit sem.'
  }
  if (t.includes('overthink') || t.includes('hlava') || t.includes('jede') || t.includes('točí')) {
    return 'Hlava v smyčce. Zkus teď:\n1. Otevři „Pára z hlavy“ → Brain Dump (3 min)\n2. Nebo Filtr reality: Je to fakt, nebo příběh?\n\nNemusíš to teď vyřešit. Stačí to dostat ven z krátkodobé paměti.'
  }
  if (t.includes('energ') || t.includes('únav') || t.includes('vyčerp') || t.includes('výčitk')) {
    return 'Nízká energie + výčitky = klasická past. Teď nejdřív tělo, ne produktivita.\n\nVyber jednu: voda · jídlo · 10 min ležení · krátká procházka.\nAž to uděláš, výčitky budou o něco tišší.'
  }
  if (t.includes('uklidnit') || t.includes('úzkost') || t.includes('panik') || t.includes('stres')) {
    return 'Nejdřív nervový systém.\n\nZkus: 4 vdechy nosem, 6 výdechů ústy, 4× dokola.\nNebo studená voda na zápěstí / obličej.\n\nAž bude o 10 % klidněji, můžeme řešit zbytek.'
  }
  if (t.includes('poslední') || t.includes('sebe') || t.includes('priorit')) {
    return 'Dáváš se na konec – a to bolí. Jedna otázka:\n\n„Co bych teď udělal pro sebe, kdybych měl jen 15 minut a nikdo to nehodnotil?“\n\nNapiš to do ranního reportu jako „věc pro sebe“. I drobnost počítá.'
  }
  if (t.includes('ahoj') || t.includes('čau') || t.includes('hel')) {
    return 'Ahoj. Jsem tady jako rychlá kotva, ne jako kouč.\n\nMůžeš napsat, co se děje, nebo kliknout na jednu z rychlých možností dole.'
  }

  return 'Slyším tě. Neumím nahradit terapii ani kamaráda, ale můžu tě nasměrovat:\n\n• Pára z hlavy → vypustit smyčku\n• Ranní/večerní report → struktura dne\n• Aktuální stav na Dnes → říct okolí, jak na tom jsi\n\nCo z toho by teď pomohlo nejvíc?'
}

export function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'bot', text: 'Ahoj. Jsem jednoduchá kotva pro chvíle, kdy nevíš, co dál. Napiš, co se děje, nebo vyber rychlou možnost.' }
  ])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages(prev => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: reply(trimmed) }])
    }, 400)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)] max-w-lg mx-auto pb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
          <MessageCircle size={20} className="text-cyan-400" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Kotva</h1>
          <p className="text-xs text-zinc-500">Jednoduchý pomocník · ne AI terapie</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-white text-black rounded-br-md'
                : 'bg-[#18181B] border border-[#27272A] text-zinc-200 rounded-bl-md'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {QUICK.map(q => (
          <button
            key={q}
            onClick={() => send(q)}
            className="text-[11px] px-2.5 py-1 rounded-full border border-[#27272A] text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
          placeholder="Napiš, co se děje..."
          className="flex-1 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2.5 text-sm"
        />
        <button
          onClick={() => send(input)}
          className="w-11 h-11 rounded-xl bg-white text-black flex items-center justify-center shrink-0"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  )
}
