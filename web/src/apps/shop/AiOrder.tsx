import { promosFor } from '../../sm/promos'
import { useEffect, useRef, useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { SM as S } from '../../sm'
import { Icon } from '../../ui/Icon'
import { ProductImg } from '../../ui/ProductImg'
import { toast } from '../../ui/Toast'
import { BackButton } from '../../ui/Button'
import { Logo } from '../../ui/Brand'
import { unitN } from './units'
import { myOrders } from './Orders'

/* ---------- the "AI": keyword parsing of the prototype, no backend ---------- */

type Line = { pid: string; dist: string; qty: number }
type Msg = {
  id: number; from: 'me' | 'ai'; tm: string
  text?: string; typing?: boolean
  audio?: { url: string | null; dur: number }      // voice message (url null = demo without mic access)
  image?: string                                    // photo preview (object URL)
  file?: { name: string; size: number }             // document (invoice, price list)
  items?: Line[]; added?: boolean
  action?: { label: string; to: string }
}

/** Product keywords (ru / kk / en) → product id. Order matters: specific before general. */
const KW: [RegExp, string][] = [[/zero|зеро/i, 'p03'], [/(кол|cola|кока).*1[,.]5|1[,.]5.*(кол|cola)/i, 'p02'], [/кол|cola|кока|coke/i, 'p01'], [/фант|fanta/i, 'p04'], [/bonaqua|бонакв/i, 'p05'], [/газ|sparkling/i, 'p07'], [/сок|шырын|juice/i, 'p08'], [/вод|\bсу\b|суы|water|elma|элма/i, 'p06'], [/кефир|айран|kefir/i, 'p10'], [/сметан|қаймақ|sour/i, 'p11'], [/морож|пломбир|ice/i, 'p12'], [/молок|сүт|milk/i, 'p09'], [/шоколад|рахат|chocolate/i, 'p13'], [/конфет|кәмпит|cand/i, 'p14'], [/чипс|lay|лейс|chips/i, 'p16'], [/пакетик|bags/i, 'p19'], [/чай|шай|tea|пиала/i, 'p18'], [/кофе|nescaf|coffee|нескаф/i, 'p20'], [/мук|\bұн|flour/i, 'p22'], [/масл|\bмай|oil/i, 'p24'], [/рис|күріш|rice/i, 'p25'], [/фри|fries/i, 'p26'], [/наггет|nugget/i, 'p27'], [/ariel|ариэл|порош/i, 'p28'], [/fairy|фейри|посуд/i, 'p30']]
const WN: Record<string, number> = { один: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, бір: 1, екі: 2, үш: 3, төрт: 4, бес: 5, алты: 6, он: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10 }

function parse(text: string): Line[] {
  const segs = text.replace(/1[,.]5/g, '1_5').replace(/0[,.]5/g, '0_5').split(/,|;|\sи\s|\sжәне\s|\sand\s|\+/i)
  const items: Line[] = []
  segs.forEach(sg => {
    const s = sg.replace(/1_5/g, '1,5').replace(/0_5/g, '')
    const k = KW.find(x => x[0].test(s)); if (!k || !S.inStock(k[1])) return
    const n = s.replace('1,5', '').match(/\d+/)
    let q = n ? +n[0] : 0
    if (!q) { const w = s.toLowerCase().split(/\s+/).find(x => WN[x]); q = w ? WN[w] : 0 }
    const p = S.prod(k[1]); const of = S.bestOffer(p)
    q = Math.max(q || 2, of.minQty)
    const ex = items.find(i => i.pid === p.id)
    if (ex) ex.qty += q; else items.push({ pid: p.id, dist: of.dist, qty: q })
  })
  return items
}

const VOICE = () => L('Колу 30 блоков, воду Элма 40 и молоко 20', 'Кола 30 блок, Элма суы 40 және сүт 20', 'Cola 30 cases, Elma water 40 and milk 20')

function reply(text: string): Omit<Msg, 'id' | 'from' | 'tm'> {
  const t = text.toLowerCase()
  if (/пора|дозаказ|заканч|бітіп|running|low|что нуж|не жет|уақыт/.test(t)) {
    // based on how often the shop orders each item (purchase history), not on the shop's stock
    const ro = S.reorder()
    return { text: L('По вашим прошлым заказам пора взять:', 'Өткен тапсырыстарыңыз бойынша алатын уақыт:', 'Based on your past orders, time to restock:'),
      items: ro.map((r: any) => ({ pid: r.pid, dist: r.of.dist, qty: r.need })) }
  }
  if (/повтор|қайтала|repeat|прошл|last/.test(t)) {
    const o = myOrders(S).find((x: any) => x.status === 'delivered') ?? myOrders(S)[0]
    if (!o) return { text: L('Заказов пока нет.', 'Әзірге тапсырыс жоқ.', 'No orders yet.') }
    return { text: `${L('Ваш прошлый заказ', 'Өткен тапсырысыңыз', 'Your last order')} ${o.id}:`, items: o.items.map((i: any) => ({ pid: i.pid, dist: o.dist, qty: i.qty })) }
  }
  if (/долг|қарыз|debt|оплат|төле|счет|счёт/.test(t)) {
    const open = S.debtsOf('s1').filter((d: any) => S.debtLeft(d) > 0)
    const sum = open.reduce((s: number, d: any) => s + S.debtLeft(d), 0)
    if (!sum) return { text: L('Долгов нет 👍', 'Қарыз жоқ 👍', 'No debts 👍') }
    return { text: `${L('К оплате', 'Төлеуге', 'Due')}: ${S.money(sum)} · ${open.length} ${L('счёта', 'шот', 'invoices')}`,
      action: { label: L('Оплатить', 'Төлеу', 'Pay'), to: 'debts' } }
  }
  if (/акци|promo|скидк|жеңілд|подар|сыйлық/.test(t)) {
    const ps = promosFor().slice(0, 3)
    if (!ps.length) return { text: L('Сейчас акций нет', 'Қазір акция жоқ', 'No promotions right now') }
    return { text: `${L('Сейчас действуют', 'Қазір жұмыс істейді', 'Live now')}:\n${ps.map((p: any) => '• ' + S.tx(p.n)).join('\n')}`,
      action: { label: L('Все акции', 'Барлық акция', 'All promotions'), to: 'promos' } }
  }
  const items = parse(text)
  if (items.length) return { text: L('Собрал заказ:', 'Тапсырысты жинадым:', 'Here is your order:'), items }
  return { text: L('Не совсем понял 🙂 Напишите, например: «колу 10, воду 5 и молоко 4».', 'Толық түсінбедім 🙂 Мысалы: «кола 10, су 5 және сүт 4».', 'Not sure I got that 🙂 Try: “cola 10, water 5 and milk 4”.') }
}

/** What the "AI" finds on a shelf photo or in a document (demo). */
const fromPhoto = (): Omit<Msg, 'id' | 'from' | 'tm'> => ({
  text: L('На фото полки не хватает:', 'Сөре фотосында жетіспейді:', 'Missing on the shelf photo:'),
  items: [['p01', 12], ['p16', 4], ['p04', 6], ['p30', 2]].filter(x => S.inStock(x[0])).map(([pid, q]) => {
    const of = S.bestOffer(pid as string); return { pid: pid as string, dist: of.dist, qty: Math.max(q as number, of.minQty) }
  }),
})
const fromFile = (): Omit<Msg, 'id' | 'from' | 'tm'> => ({
  text: L('Прочитал список из файла:', 'Файлдағы тізімді оқыдым:', 'Read the list from the file:'),
  items: [['p01', 20], ['p06', 30], ['p09', 10], ['p13', 3], ['p18', 2]].filter(x => S.inStock(x[0])).map(([pid, q]) => {
    const of = S.bestOffer(pid as string); return { pid: pid as string, dist: of.dist, qty: Math.max(q as number, of.minQty) }
  }),
})

/* chat survives navigation inside the session */
let SEQ = 1
const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
let HISTORY: Msg[] | null = null
const greet = (): Msg[] => [{ id: SEQ++, from: 'ai', tm: now(),
  text: L('Сәлем! Напишите или скажите голосом, что заказать — например «колу 30 и молоко 20».', 'Сәлем! Не керегін жазыңыз не айтыңыз — мысалы «кола 30 және сүт 20».', 'Hi! Type or say what to order — e.g. “cola 30 and milk 20”.') }]

/** /shop/ai: order by chat, voice, photo or file. The AI builds a list; "В корзину" adds it, then checkout as usual. */
export function AiOrder({ onBack, onGo }: { onBack: () => void; onGo: (to: string) => void }) {
  const SM = useSM()
  const [msgs, setMsgs] = useState<Msg[]>(() => (HISTORY ??= greet()))
  const [text, setText] = useState('')
  const [rec, setRec] = useState<{ start: number; fake: boolean } | null>(null)
  const [, tick] = useState(0)
  const end = useRef<HTMLDivElement>(null)
  const fileIn = useRef<HTMLInputElement>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])

  useEffect(() => { HISTORY = msgs; end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs])

  // recording timer (auto-stops at 60 s)
  useEffect(() => {
    if (!rec) return
    const id = setInterval(() => { tick(x => x + 1); if (Date.now() - rec.start > 60000) stopRec(true) }, 200)
    return () => clearInterval(id)
  }, [rec])

  /** User message, typing dots, then the AI's answer. */
  const post = (mine: Omit<Msg, 'id' | 'from' | 'tm'>, answer: () => Omit<Msg, 'id' | 'from' | 'tm'>, delay = 900) => {
    const typing: Msg = { id: SEQ++, from: 'ai', tm: now(), typing: true }
    setMsgs(m => [...m, { id: SEQ++, from: 'me', tm: now(), ...mine }, typing])
    setTimeout(() => setMsgs(m => m.filter(x => x.id !== typing.id).concat({ id: SEQ++, from: 'ai', tm: now(), ...answer() })), delay)
  }
  const say = (t: string) => { if (t.trim()) post({ text: t.trim() }, () => reply(t)) }

  /* voice: real microphone when allowed, otherwise a silent demo message */
  const startRec = async () => {
    chunks.current = []
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream)
      r.ondataavailable = e => chunks.current.push(e.data)
      r.start(); recorder.current = r
      setRec({ start: Date.now(), fake: false })
    } catch {
      setRec({ start: Date.now(), fake: true })
    }
  }
  const stopRec = (send: boolean) => {
    if (!rec) return
    const dur = Math.max(1, Math.round((Date.now() - rec.start) / 1000))
    const r = recorder.current; recorder.current = null; setRec(null)
    const finish = (url: string | null) => { if (send) post({ audio: { url, dur } }, () => reply(VOICE()), 1200) }
    if (r) {
      r.onstop = () => { r.stream.getTracks().forEach(t => t.stop()); finish(send ? URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType })) : null) }
      r.stop()
    } else finish(null)
  }

  /* photo or document */
  const attach = (f: File | undefined) => {
    if (!f) return
    if (f.type.startsWith('image/')) post({ image: URL.createObjectURL(f) }, fromPhoto, 1600)
    else post({ file: { name: f.name, size: f.size } }, fromFile, 1600)
  }

  const send = () => { if (text.trim()) { say(text); setText('') } else startRec() }

  const addAll = (m: Msg) => {
    m.items!.forEach(i => SM.cart.add(i.pid, i.dist, i.qty, 'chat'))
    setMsgs(ms => ms.map(x => x.id === m.id ? { ...x, added: true } : x))
    toast(L('Добавлено в корзину', 'Себетке қосылды', 'Added to cart'))
  }

  const quick = [
    L('Что пора дозаказать?', 'Нені қайта алу керек?', 'What should I restock?'),
    L('Повтори прошлый заказ', 'Өткен тапсырысты қайтала', 'Repeat my last order'),
    L('Мой долг', 'Менің қарызым', 'My debt'),
    L('Акции', 'Акциялар', 'Promotions'),
  ]
  const secs = rec ? Math.floor((Date.now() - rec.start) / 1000) : 0

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      {/* header */}
      <div className="sticky top-0 z-20 bg-white/95 pt-[50px] backdrop-blur">
        <div className="flex h-14 items-center gap-2.5 px-2">
          <BackButton onClick={onBack} />
          <Logo size={36} />
          <span className="min-w-0">
            <b className="block text-[16px] font-semibold leading-tight">Sauda AI</b>
            <span className="block text-[12px] text-[#0E9F6E]">{L('онлайн', 'онлайн', 'online')}</span>
          </span>
        </div>
      </div>

      {/* messages */}
      <div className="flex flex-1 flex-col gap-2 px-3 py-4">
        {msgs.map(m => m.from === 'me' ? (
          m.image ? (
            <div key={m.id} className="relative ml-16 self-end overflow-hidden rounded-[18px] rounded-br-md bg-brand p-1">
              <img src={m.image} alt="" className="max-h-[260px] rounded-[14px] object-cover" />
              <span className="absolute bottom-2.5 right-3 rounded-full bg-black/45 px-1.5 text-[11px] text-white">{m.tm}</span>
            </div>
          ) : m.file ? (
            <div key={m.id} className="ml-12 flex items-center gap-3 self-end rounded-[18px] rounded-br-md bg-brand px-3 py-2.5 text-white">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20"><Icon name="file" size={20} /></span>
              <span className="min-w-0">
                <b className="block max-w-[180px] truncate text-[14px] font-semibold">{m.file.name}</b>
                <span className="text-[12px] opacity-80">{fileSize(m.file.size)} · {m.tm}</span>
              </span>
            </div>
          ) : m.audio ? (
            <div key={m.id} className="ml-12 self-end rounded-[18px] rounded-br-md bg-brand px-2.5 py-2 text-white">
              <Voice url={m.audio.url} dur={m.audio.dur} seed={m.id} tm={m.tm} />
            </div>
          ) : (
            <div key={m.id} className="ml-12 self-end rounded-[18px] rounded-br-md bg-brand px-3.5 py-2 text-[15px] text-white">
              <span className="whitespace-pre-line">{m.text}</span>
              <span className="ml-2 align-bottom text-[11px] opacity-70">{m.tm}</span>
            </div>
          )
        ) : m.typing ? (
          <div key={m.id} className="flex w-fit gap-1 rounded-[18px] rounded-bl-md bg-white px-4 py-3">
            {[0, 1, 2].map(i => <i key={i} className="size-2 animate-bounce rounded-full bg-muted/60" style={{ animationDelay: `${i * 150}ms` }} />)}
          </div>
        ) : (
          <div key={m.id} className={`self-start rounded-[18px] rounded-bl-md bg-white px-3.5 py-2.5 text-[15px] ${m.items ? 'w-full' : 'mr-12'}`}>
            <span className="whitespace-pre-line">{m.text}</span>
            {m.items && m.items.length > 0 && <Proposal m={m} onAdd={() => addAll(m)} onCart={() => onGo('cart')} />}
            {m.action && (
              <button onClick={() => onGo(m.action!.to)} className="mt-2 flex h-9 items-center rounded-full bg-brand-050 px-4 text-[14px] font-semibold text-brand">{m.action.label}</button>
            )}
            {!m.items && <span className="ml-2 align-bottom text-[11px] text-muted">{m.tm}</span>}
          </div>
        ))}
        <div ref={end} />
      </div>

      {/* quick replies + input */}
      <div className="sticky bottom-0 z-10 bg-canvas/95 pb-7 backdrop-blur">
        {!rec && (
          <div className="flex gap-2 overflow-x-auto px-3 pb-2 pt-1 [scrollbar-width:none]">
            {quick.map(q => (
              <button key={q} onClick={() => say(q)} className="h-9 shrink-0 rounded-full border border-line bg-white px-3.5 text-[14px] font-medium">{q}</button>
            ))}
          </div>
        )}
        <input ref={fileIn} type="file" hidden accept="image/*,.pdf,.xls,.xlsx,.csv,.doc,.docx,.txt"
          onChange={e => { attach(e.target.files?.[0]); e.target.value = '' }} />
        <form onSubmit={e => { e.preventDefault(); rec ? stopRec(true) : send() }} className="flex items-center gap-2 px-3 pt-1">
          {rec ? (
            <>
              <button type="button" onClick={() => stopRec(false)} aria-label={L('Отменить', 'Болдырмау', 'Cancel')}
                className="grid size-11 shrink-0 place-items-center rounded-full text-[#FF3B30] hover:bg-white"><Icon name="trash" size={20} /></button>
              <span className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white px-4 text-[15px]">
                <i className="size-2.5 animate-pulse rounded-full bg-[#FF3B30]" />
                <span className="tabular-nums">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>
                <span className="flex flex-1 items-center justify-end gap-[3px]">
                  {Array.from({ length: 18 }, (_, i) => <i key={i} className="w-[3px] animate-pulse rounded-full bg-brand/60" style={{ height: 6 + ((i * 7) % 16), animationDelay: `${(i * 53) % 600}ms` }} />)}
                </span>
              </span>
            </>
          ) : (
            <>
              <button type="button" onClick={() => fileIn.current?.click()} aria-label={L('Фото или файл', 'Фото не файл', 'Photo or file')}
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-white"><ClipIcon /></button>
              <input value={text} onChange={e => setText(e.target.value)} placeholder={L('Сообщение', 'Хабарлама', 'Message')}
                className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-[16px] text-ink outline-none placeholder:text-[#A5A7AD] focus:ring-2 focus:ring-brand/30" />
            </>
          )}
          <button type="submit" aria-label={rec || text.trim() ? L('Отправить', 'Жіберу', 'Send') : L('Голос', 'Дауыс', 'Voice')}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white">
            <Icon name={rec || text.trim() ? 'send' : 'mic'} size={20} />
          </button>
        </form>
      </div>
    </div>
  )
}

const fileSize = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`

function ClipIcon() {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" />
    </svg>
  )
}

/** Voice message: play / pause, waveform that fills while playing, duration. Without a recording it plays silently. */
function Voice({ url, dur, seed, tm }: { url: string | null; dur: number; seed: number; tm: string }) {
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)                 // 0..1
  const audio = useRef<HTMLAudioElement | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => { audio.current?.pause(); clearInterval(timer.current) }, [])

  const toggle = () => {
    if (playing) { audio.current?.pause(); clearInterval(timer.current); setPlaying(false); return }
    const from = pos >= 1 ? 0 : pos
    const started = Date.now() - from * dur * 1000
    if (url) {
      audio.current ??= new Audio(url)
      audio.current.currentTime = from * dur
      audio.current.play().catch(() => {})
    }
    setPlaying(true)
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / (dur * 1000))
      setPos(p)
      if (p >= 1) { clearInterval(timer.current); audio.current?.pause(); setPlaying(false) }
    }, 50)
  }

  const bars = Array.from({ length: 26 }, (_, i) => 5 + ((seed * 13 + i * 29) % 17))
  const left = Math.round(dur * (playing || pos ? 1 - pos : 1))
  return (
    <div className="flex items-center gap-2.5">
      <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand">
        {playing
          ? <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1" width="3.5" height="12" rx="1" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" /></svg>
          : <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.6v10.8a.8.8 0 0 0 1.2.7l8.6-5.4a.8.8 0 0 0 0-1.4L4.2.9A.8.8 0 0 0 3 1.6Z" /></svg>}
      </button>
      <span className="flex items-center gap-[2px]">
        {bars.map((h, i) => <i key={i} className={`w-[3px] rounded-full ${i / bars.length < pos ? 'bg-white' : 'bg-white/45'}`} style={{ height: h }} />)}
      </span>
      <span className="text-[12px] tabular-nums opacity-85">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      <span className="self-end text-[11px] opacity-70">{tm}</span>
    </div>
  )
}

/** The AI's order: product rows, total, one button. */
function Proposal({ m, onAdd, onCart }: { m: Msg; onAdd: () => void; onCart: () => void }) {
  const SM = useSM()
  const total = m.items!.reduce((s, i) => s + i.qty * SM.offer(i.pid, i.dist).price, 0)
  return (
    <div className="mt-2">
      {m.items!.map(i => {
        const p = SM.prod(i.pid), o = SM.offer(p, i.dist)
        return (
          <div key={i.pid} className="flex items-center gap-3 border-t border-line py-2 first:border-t-0">
            <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-canvas p-1"><ProductImg p={p} /></span>
            <span className="min-w-0 flex-1">
              <b className="line-clamp-1 text-[14px] font-medium">{SM.pname(p)}</b>
              <span className="text-[13px] text-muted">{unitN(p.unit, i.qty)}</span>
            </span>
            <b className="text-[14px] font-semibold">{SM.money(i.qty * o.price)}</b>
          </div>
        )
      })}
      <div className="flex items-center justify-between border-t border-line pt-2.5">
        <span className="text-[14px] text-muted">{L('Итого', 'Барлығы', 'Total')}</span>
        <b className="text-[16px] font-bold">{SM.money(total)}</b>
      </div>
      {m.added ? (
        <button onClick={onCart} className="mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#E7F7EF] text-[14px] font-semibold text-[#0E9F6E]">
          <Icon name="check" size={16} stroke={2.4} />{L('В корзине · открыть', 'Себетте · ашу', 'In cart · open')}
        </button>
      ) : (
        <button onClick={onAdd} className="mt-2.5 flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] bg-brand text-[14px] font-semibold text-white">
          <Icon name="cart" size={16} />{L('В корзину', 'Себетке', 'Add to cart')}
        </button>
      )}
    </div>
  )
}
