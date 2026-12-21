import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { ScreenHeader } from './ScreenHeader'
import { toast } from '../../ui/Toast'

type Lv = { id: string; from: number; earn: number; mk: number; c1: string; c2: string; ic: string; perks: unknown[] }
type Raffle = { id: string; ic: string; cost: number; date: string; tickets: number; t: unknown; d: unknown }
type Mission = { id: string; ic: string; t: unknown }

/** Prize pictures per draw (files in public/banners); draws without one show their icon. */
const PRIZE: Record<string, { img: string }> = { r1: { img: '/banners/iphone.png' }, r2: { img: '/banners/fridge.png' } }

type Move = { k: string; ref: string; amt: number; tm: string }

/** Sauda Club (/shop/loyalty): cashback balance, level + progress, levels, missions, prize draws, history. */
export function Club({ onBack }: { onBack: () => void }) {
  const SM = useSM()
  const lv: Lv = SM.level(), nx: Lv | null = SM.nextLevel(), v: number = SM.vol90('s1')
  const pc = nx ? Math.min(100, (100 * (v - lv.from)) / (nx.from - lv.from)) : 100
  const bal: number = SM.cbBal(), pend: number = SM.cbPending()
  const [pick, setPick] = useState<string>(lv.id)
  const [help, setHelp] = useState(false)
  const [buy, setBuy] = useState<Raffle | null>(null)
  const pts: number = SM.pts()
  const missions: Mission[] = SM.MISSIONS
  const raffles: Raffle[] = SM.D.raffles

  const claim = (m: Mission) => { const v = SM.claimMission(m.id); if (v) toast(`+${SM.money(v)} ${L('на кешбэк', 'кешбэкке', 'to cashback')}`) }
  const invite = () => { SM.invite(); toast(L('Ссылка отправлена', 'Сілтеме жіберілді', 'Link sent')) }
  const ticket = () => {
    if (!buy) return
    const n = SM.buyTicket(buy.id); setBuy(null)
    if (n) toast(`${L('Билет', 'Билет', 'Ticket')} №${n} · ${L('удачи!', 'сәттілік!', 'good luck!')}`)
  }
  const levels: Lv[] = SM.LEVELS
  const cur = levels.findIndex(x => x.id === lv.id)
  const sel = levels.find(x => x.id === pick) ?? lv

  // real wallet moves first, then the demo starting history (explains the opening balance)
  const moves: Move[] = [
    ...SM.cbHist().map((x: { amt: number; ref: string; tm: string }) => ({ k: SM.cbKind(x), ref: SM.cbRef(x), amt: x.amt, tm: x.tm })),
    { k: SM.cbKind({ kind: 'order' }), ref: 'SM-24833', amt: 1240, tm: SM.date('2026-12-14') },
    { k: SM.cbKind({ kind: 'mission' }), ref: L('ИИ-заказ', 'ЖИ-тапсырыс', 'AI order'), amt: 500, tm: SM.date('2026-12-09') },
    { k: SM.cbKind({ kind: 'spend' }), ref: 'SM-24811', amt: -2600, tm: SM.date('2026-12-06') },
    { k: SM.cbKind({ kind: 'order' }), ref: 'SM-24811', amt: 980, tm: SM.date('2026-12-06') },
  ]

  return (
    <div className="min-h-full bg-canvas pb-8">
      <ScreenHeader title="Sauda Club" onBack={onBack}
        right={<button onClick={() => setHelp(true)} aria-label="?" className="grid size-9 place-items-center rounded-full text-ink hover:bg-canvas"><Icon name="info" size={20} /></button>} />

      {/* hero: balance + level progress, painted in the level's colours */}
      <div className="relative mx-4 mt-3 overflow-hidden rounded-[22px] p-5 text-white"
        style={{ background: `linear-gradient(135deg, ${lv.c1}, ${lv.c2})` }}>
        <span className="pointer-events-none absolute -right-8 -top-10 size-40 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-14 right-10 size-28 rounded-full bg-white/[.07]" />
        <div className="relative flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[13px] font-semibold">
            <Icon name={lv.ic} size={14} />{SM.lvlName(lv)}
          </span>
          <span className="text-[13px] font-semibold opacity-90">{L('кешбэк', 'кешбэк', 'cashback')} {SM.pct(lv.earn)}</span>
        </div>
        <b className="relative mt-4 block text-[34px] font-bold leading-none tracking-tight">{SM.money(bal)}</b>
        {pend > 0 && <span className="relative mt-1.5 block text-[13px] opacity-90">+{SM.money(pend)} {L('после доставки', 'жеткізуден кейін', 'after delivery')}</span>}

        <div className="relative mt-5">
          <span className="block h-1.5 overflow-hidden rounded-full bg-white/25">
            <i className="block h-full rounded-full bg-white" style={{ width: `${pc.toFixed(1)}%` }} />
          </span>
          <span className="mt-2 block text-[13px] opacity-95">
            {nx
              ? <>{L('Ещё', 'Тағы', 'Another')} <b className="font-semibold">{SM.money(nx.from - v)}</b> {L('до', 'дейін', 'to')} {SM.lvlName(nx)}</>
              : L('Максимальный уровень', 'Ең жоғары деңгей', 'Top level')}
          </span>
        </div>
      </div>

      {/* levels */}
      <div className="mx-4 mt-4 rounded-2xl bg-white p-4">
        <div className="grid grid-cols-4 gap-2">
          {levels.map((x, i) => {
            const on = x.id === pick, passed = i < cur, me = i === cur
            return (
              <button key={x.id} onClick={() => setPick(x.id)}
                className={`relative flex flex-col items-center gap-1.5 rounded-xl py-2.5 transition-colors ${on ? 'bg-brand-050' : 'hover:bg-canvas'}`}>
                <span className={`grid size-10 place-items-center rounded-full text-white ${i > cur ? 'opacity-40' : ''}`}
                  style={{ background: `linear-gradient(135deg, ${x.c1}, ${x.c2})` }}>
                  <Icon name={passed ? 'check' : x.ic} size={18} stroke={passed ? 2.4 : 1.8} />
                </span>
                <b className={`text-[12px] font-semibold ${on ? 'text-brand' : ''}`}>{SM.lvlName(x)}</b>
                <span className="text-[12px] text-muted">{SM.pct(x.earn)}</span>
                {me && <i className="absolute right-2 top-2 size-2 rounded-full bg-brand ring-2 ring-white" />}
              </button>
            )
          })}
        </div>
        <div className="mt-3 border-t border-line pt-3">
          {sel.perks.map((p, i) => (
            <div key={i} className="flex items-center gap-2.5 py-1.5 text-[14px]">
              <Icon name="check" size={16} stroke={2.4} className={levels.indexOf(sel) <= cur ? 'text-[#0E9F6E]' : 'text-muted'} />
              <span>{SM.tx(p)}</span>
            </div>
          ))}
          {levels.indexOf(sel) > cur && (
            <span className="mt-1 block text-[13px] text-muted">{L('С', 'Бастап', 'From')} {SM.moneyK(sel.from)} {L('в месяц', 'айына', 'a month')}</span>
          )}
        </div>
      </div>

      {/* missions */}
      <div className="mx-4 mb-2 mt-6 flex items-center justify-between">
        <h3 className="text-[17px] font-semibold">{L('Задания', 'Тапсырмалар', 'Missions')}</h3>
        {lv.mk > 1 && <span className="rounded-full bg-brand-050 px-2.5 py-0.5 text-[13px] font-semibold text-brand">×{String(lv.mk).replace('.', ',')}</span>}
      </div>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {missions.map((m, i) => {
          const st = SM.missionState(m), v: number = SM.missionCb(m)
          return (
            <div key={m.id} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
              <span className={`grid size-10 shrink-0 place-items-center rounded-full ${st.claimed ? 'bg-[#E7F7EF] text-[#0E9F6E]' : 'bg-brand-050 text-brand'}`}>
                <Icon name={st.claimed ? 'check' : m.ic} size={19} stroke={st.claimed ? 2.4 : 1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <b className={`block text-[14px] font-medium leading-snug ${st.claimed ? 'text-muted' : ''}`}>{SM.tx(m.t)}</b>
                <span className="text-[13px] font-semibold text-[#0E9F6E]">{st.claimed ? L('Получено', 'Алынды', 'Claimed') + ' ' : ''}+{SM.money(v)}</span>
              </div>
              {!st.claimed && st.done && (
                <button onClick={() => claim(m)} className="h-8 shrink-0 rounded-full bg-brand px-3.5 text-[13px] font-semibold text-white">{L('Забрать', 'Алу', 'Claim')}</button>
              )}
              {!st.claimed && !st.done && m.id === 'ms_ref' && (
                <button onClick={invite} className="h-8 shrink-0 rounded-full bg-brand-050 px-3.5 text-[13px] font-semibold text-brand">{L('Пригласить', 'Шақыру', 'Invite')}</button>
              )}
            </div>
          )
        })}
      </div>

      {/* prize draws: points balance on top, prizes as calm product-like tiles; buying happens in the sheet */}
      <h3 className="mx-4 mb-2 mt-6 text-[17px] font-semibold">{L('Розыгрыши', 'Ұтыстар', 'Prize draws')}</h3>
      <div className="mx-4 rounded-2xl bg-white py-4">
        <div className="flex items-end justify-between px-4">
          <div>
            <small className="block text-[13px] text-muted">{L('Ваши баллы', 'Сіздің ұпайларыңыз', 'Your points')}</small>
            <b className="text-[26px] font-bold leading-tight tracking-tight">{SM.num(pts)}</b>
          </div>
          <span className="pb-1 text-[13px] text-muted">{L('1 балл = 1 000 ₸', '1 ұпай = 1 000 ₸', '1 pt = ₸1,000')}</span>
        </div>
        <div className="mt-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
          {raffles.map(r => {
            const art = PRIZE[r.id], mine: { n: string }[] = SM.myTickets(r.id)
            return (
              <button key={r.id} onClick={() => setBuy(r)} className="w-[132px] shrink-0 text-left">
                <span className="relative grid h-[132px] place-items-center overflow-hidden rounded-xl bg-canvas">
                  {art?.img
                    ? <img src={art.img} alt="" className="h-[112px] object-contain" />
                    : <Icon name={r.ic} size={52} stroke={1.4} className="text-brand" />}
                  {mine.length > 0 && (
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      <Icon name="ticket" size={12} />{mine.length}
                    </span>
                  )}
                </span>
                <b className="mt-2 line-clamp-2 text-[14px] font-medium leading-snug">{SM.tx(r.t)}</b>
                <span className="mt-1 block text-[13px] font-semibold">{r.cost} {L('баллов', 'ұпай', 'pts')}</span>
                <span className="block text-[12px] text-muted">{L('итоги', 'қорытынды', 'draw')} {SM.date(r.date)}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* history */}
      <h3 className="mx-4 mb-2 mt-6 text-[17px] font-semibold">{L('История', 'Тарих', 'History')}</h3>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {moves.map((m, i) => {
          const plus = m.amt > 0
          return (
            <div key={i} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${plus ? 'bg-[#E7F7EF] text-[#0E9F6E]' : 'bg-canvas text-ink'}`}>
                <Icon name={plus ? 'plus' : 'minus'} size={16} stroke={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[15px] font-medium">{m.k}</b>
                <span className="block truncate text-[13px] text-muted">{m.ref} · {m.tm}</span>
              </div>
              <b className={`text-[15px] font-semibold ${plus ? 'text-[#0E9F6E]' : ''}`}>{plus ? '+' : '−'}{SM.money(Math.abs(m.amt))}</b>
            </div>
          )
        })}
      </div>

      {buy && (
        <Sheet title={SM.tx(buy.t)} onClose={() => setBuy(null)}
          footer={<Button onClick={ticket} disabled={pts < buy.cost}>{L('Купить билет', 'Билет алу', 'Buy ticket')} · {buy.cost} {L('баллов', 'ұпай', 'pts')}</Button>}>
          <div className="px-4 pb-2">
            <div className="grid h-[160px] place-items-center rounded-2xl bg-canvas">
              {PRIZE[buy.id]?.img ? <img src={PRIZE[buy.id].img} alt="" className="h-[140px] object-contain" /> : <Icon name={buy.ic} size={64} stroke={1.3} className="text-brand" />}
            </div>
            <p className="mt-3 text-[15px]">{SM.tx(buy.d)}</p>
            {SM.myTickets(buy.id).length > 0 && (
              <span className="mt-3 flex flex-wrap gap-1">
                {SM.myTickets(buy.id).map((t: { n: string }) => <span key={t.n} className="rounded-md bg-brand-050 px-1.5 py-0.5 text-[12px] font-semibold text-brand">№{t.n}</span>)}
              </span>
            )}
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-[14px]">
              <span className="text-muted">{L('Итоги', 'Қорытынды', 'Draw date')}</span><b className="font-semibold">{SM.date(buy.date)}</b>
            </div>
            <div className="flex justify-between pt-2 text-[14px]">
              <span className="text-muted">{pts >= buy.cost ? L('Останется', 'Қалады', 'Left') : L('Не хватает', 'Жетпейді', 'Short by')}</span><b className="font-semibold">{SM.num(Math.abs(pts - buy.cost))} {L('баллов', 'ұпай', 'pts')}</b>
            </div>
          </div>
        </Sheet>
      )}

      {help && (
        <Sheet title={L('Как это работает', 'Бұл қалай жұмыс істейді', 'How it works')} onClose={() => setHelp(false)}
          footer={<Button onClick={() => setHelp(false)}>{L('Понятно', 'Түсінікті', 'Got it')}</Button>}>
          <div className="px-4 pb-2">
            {([
              ['receipt', L('Кешбэк с каждого доставленного заказа', 'Әр жеткізілген тапсырыстан кешбэк', 'Cashback on every delivered order')],
              ['award', L('Чем больше закупок за месяц — тем выше уровень', 'Айлық сатып алу көп болса — деңгей жоғары', 'More monthly purchases — higher level')],
              ['card', L('Тратьте при оплате через Kaspi — до 20% суммы', 'Kaspi арқылы төлегенде жұмсаңыз — сомадан 20%-ға дейін', 'Spend when paying via Kaspi — up to 20%')],
              ['ticket', L('1 балл за 1 000 ₸ закупок — на билеты розыгрышей', '1 000 ₸ сатып алуға 1 ұпай — ұтыс билеттеріне', '1 point per ₸1,000 — for draw tickets')],
            ] as const).map(([ic, t]) => (
              <div key={ic} className="flex items-center gap-3 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-050 text-brand"><Icon name={ic} size={20} /></span>
                <span className="text-[15px]">{t}</span>
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
