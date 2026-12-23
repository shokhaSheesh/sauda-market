import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { SM } from '../../sm'
import { buyTicket, raffle, raffles, raffleState, ticketsOf, winOf, type Raffle } from '../../sm/raffles'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { ScreenHeader } from './ScreenHeader'
import { toast } from '../../ui/Toast'
import { cbMoves } from './cbMoves'

type Lv = { id: string; from: number; earn: number; mk: number; c1: string; c2: string; ic: string }
type Mission = { id: string; ic: string; t: unknown; off?: boolean }

const Prize = ({ r, h, icon }: { r: Raffle; h: number; icon: number }) => { const src = SM.photo(r.img); return src ? <img src={src} alt="" className="max-w-full object-contain" style={{ height: h }} /> : <Icon name="gift" size={icon} stroke={1.4} className="text-brand" /> }
/** Running draws first, then the ones waiting for results, then the past ones. */
const RANK = { live: 0, wait: 1, done: 2, off: 3 }
const shownRaffles = (): Raffle[] => raffles().filter(r => !r.cancel).sort((a, b) => { const x = RANK[raffleState(a)], y = RANK[raffleState(b)]; return x - y || (x === 2 ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) })
const mineIn = (r: Raffle) => ticketsOf(r.id).filter(t => t.shop === SM.D.me.shop)

/** Sauda Club (/shop/loyalty): cashback balance, level + progress, levels, missions, prize draws, history. */
export function Club({ onBack }: { onBack: () => void }) {
  const SM = useSM()
  const lv: Lv = SM.level(), nx: Lv | null = SM.nextLevel(), v: number = SM.vol90('s1')
  const pc = nx ? Math.min(100, (100 * (v - lv.from)) / (nx.from - lv.from)) : 100
  const bal: number = SM.cbBal(), pend: number = SM.cbPending()
  const [pick, setPick] = useState<string>(lv.id)
  const [help, setHelp] = useState(false)
  const [params] = useSearchParams(), [open, setOpen] = useState(params.get('raffle') ?? '') // a banner or a notification opens one draw
  const buy = raffle(open)
  const pts: number = SM.pts()
  const missions: Mission[] = SM.MISSIONS.filter((m: Mission) => !m.off || SM.missionState(m).claimed)
  const draws = shownRaffles()

  const claim = (m: Mission) => { const v = SM.claimMission(m.id); if (v) toast(`+${SM.money(v)} ${L('на кешбек', 'кешбэкке', 'to cashback')}`) }
  const invite = () => { SM.invite(); toast(L('Ссылка отправлена', 'Сілтеме жіберілді', 'Link sent')) }
  const ticket = () => {
    if (!buy) return
    const n = buyTicket(buy.id); setOpen('')
    if (n) toast(`${L('Билет', 'Билет', 'Ticket')} №${n} · ${L('удачи!', 'сәттілік!', 'good luck!')}`)
  }
  const levels: Lv[] = SM.LEVELS
  const cur = levels.findIndex(x => x.id === lv.id)
  const sel = levels.find(x => x.id === pick) ?? lv

  const moves = cbMoves('s1')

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
          <span className="text-[13px] font-semibold opacity-90">{L('кешбек', 'кешбэк', 'cashback')} {SM.pct(lv.earn)}</span>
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
          {SM.perksOf(sel).map((p: unknown, i: number) => (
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
      {missions.length > 0 && <div className="mx-4 mb-2 mt-6 flex items-center justify-between">
        <h3 className="text-[17px] font-semibold">{L('Задания', 'Тапсырмалар', 'Missions')}</h3>
        {lv.mk > 1 && <span className="rounded-full bg-brand-050 px-2.5 py-0.5 text-[13px] font-semibold text-brand">×{String(lv.mk).replace('.', L(',', ',', '.'))}</span>}
      </div>}
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {missions.map((m, i) => {
          const st = SM.missionState(m), v: number = moves.find(x => x.kind === 'mission' && SM.cbRef({ kind: 'mission', ref: m.id }) === x.ref)?.amt ?? SM.missionCb(m)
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
          <span className="pb-1 text-[13px] text-muted">{L('1 балл', '1 ұпай', '1 pt')} = {SM.money(SM.CB.per)}</span>
        </div>
        <div className="mt-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
          {draws.map(r => {
            const mine = mineIn(r), st = raffleState(r)
            return (
              <button key={r.id} type="button" onClick={() => setOpen(r.id)} className="w-[132px] shrink-0 text-left">
                <span className={`relative grid h-[132px] place-items-center overflow-hidden rounded-xl bg-canvas ${st === 'done' ? 'opacity-60' : ''}`}>
                  <Prize r={r} h={112} icon={52} />
                  {mine.length > 0 && (
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-brand px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      <Icon name="ticket" size={12} />{mine.length}
                    </span>
                  )}
                </span>
                <b className="mt-2 line-clamp-2 text-[14px] font-medium leading-snug">{SM.tx(r.t)}</b>
                <span className="mt-1 block text-[13px] font-semibold">{SM.num(r.cost)} {L('баллов', 'ұпай', 'pts')}</span>
                <span className="block text-[12px] text-muted">{st === 'live' ? `${L('итоги', 'қорытынды', 'draw')} ${SM.date(r.date)}` : st === 'wait' ? L('скоро итоги', 'жақында қорытынды', 'results soon') : L('завершён', 'аяқталды', 'ended')}</span>
              </button>
            )
          })}
        </div>
        {!draws.length && <p className="px-4 text-[14px] text-muted">{L('Новых розыгрышей пока нет', 'Әзірге жаңа ұтыс жоқ', 'No draws yet')}</p>}
      </div>

      {/* history */}
      <h3 className="mx-4 mb-2 mt-6 text-[17px] font-semibold">{L('История', 'Тарих', 'History')}</h3>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {!moves.length && <p className="px-4 py-4 text-[14px] text-muted">{L('Операций ещё не было', 'Операция әлі болған жоқ', 'No operations yet')}</p>}
        {moves.map((m, i) => {
          const plus = m.amt > 0
          return (
            <div key={m.id} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-line' : ''}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${plus ? 'bg-[#E7F7EF] text-[#0E9F6E]' : 'bg-canvas text-ink'}`}>
                <Icon name={plus ? 'plus' : 'minus'} size={16} stroke={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[15px] font-medium">{m.k}</b>
                <span className="block truncate text-[13px] text-muted">{m.ref} · {m.date === SM.TODAY && m.tm ? m.tm : SM.date(m.date)}</span>
              </div>
              <b className={`text-[15px] font-semibold ${plus ? 'text-[#0E9F6E]' : ''}`}>{plus ? '+' : '−'}{SM.money(Math.abs(m.amt))}</b>
            </div>
          )
        })}
      </div>

      {buy && !buy.cancel && <RaffleSheet r={buy} pts={pts} onBuy={ticket} onClose={() => setOpen('')} />}

      {help && (
        <Sheet title={L('Как это работает', 'Бұл қалай жұмыс істейді', 'How it works')} onClose={() => setHelp(false)}
          footer={<Button onClick={() => setHelp(false)}>{L('Понятно', 'Түсінікті', 'Got it')}</Button>}>
          <div className="px-4 pb-2">
            {([
              ['receipt', L('Кешбек с каждого доставленного заказа', 'Әр жеткізілген тапсырыстан кешбэк', 'Cashback on every delivered order')],
              ['award', L('Чем больше закупок за месяц — тем выше уровень', 'Айлық сатып алу көп болса — деңгей жоғары', 'More monthly purchases — higher level')],
              ['card', L('Тратьте при оплате через Kaspi — до', 'Kaspi арқылы төлегенде жұмсаңыз — ең көбі', 'Spend when paying via Kaspi — up to') + ` ${SM.CB.cap}%`],
              ['ticket', L(`1 балл за ${SM.money(SM.CB.per)} закупок — на билеты розыгрышей`, `${SM.money(SM.CB.per)} сатып алуға 1 ұпай — ұтыс билеттеріне`, `1 point per ${SM.money(SM.CB.per)} — for draw tickets`)],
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

/** One draw: what is played for, my tickets; later the winning numbers. */
function RaffleSheet({ r, pts, onBuy, onClose }: { r: Raffle; pts: number; onBuy: () => void; onClose: () => void }) {
  const st = raffleState(r), mine = mineIn(r), won = mine.filter(t => winOf(r, t.n)), enough = pts >= r.cost
  const row = (k: string, v: string) => <div className="flex justify-between pt-2 text-[14px]"><span className="text-muted">{k}</span><b className="font-semibold">{v}</b></div>
  const chip = (n: string, on: boolean) => <span key={n} className={`rounded-md px-1.5 py-0.5 text-[12px] font-semibold ${on ? 'bg-brand text-white' : 'bg-brand-050 text-brand'}`}>№{n}</span>
  return (
    <Sheet title={SM.tx(r.t)} onClose={onClose}
      footer={st === 'live' ? <Button onClick={onBuy} disabled={!enough}>{L('Купить билет', 'Билет алу', 'Buy ticket')} · {SM.num(r.cost)} {L('баллов', 'ұпай', 'pts')}</Button>
        : <Button onClick={onClose}>{L('Понятно', 'Түсінікті', 'Got it')}</Button>}>
      <div className="px-4 pb-2">
        <div className="grid h-[160px] place-items-center rounded-2xl bg-canvas"><Prize r={r} h={140} icon={64} /></div>
        {won.length > 0 && <p className="mt-3 rounded-xl bg-[#E7F7EF] px-3 py-2.5 text-[15px] font-semibold text-[#0E7A50]">{L('Вы выиграли!', 'Сіз ұттыңыз!', 'You won!')} {won.map(t => `№${t.n}`).join(', ')}{winOf(r, won[0].n)?.given ? ` · ${L('приз вручён', 'жүлде берілді', 'prize handed over')}` : ''}</p>}
        {SM.tx(r.d) && <p className="mt-3 text-[15px]">{SM.tx(r.d)}</p>}
        {mine.length > 0 && <div className="mt-3"><small className="mb-1 block text-[13px] text-muted">{L('Ваши билеты', 'Сіздің билеттеріңіз', 'Your tickets')}</small><span className="flex flex-wrap gap-1">{mine.map(t => chip(t.n, !!winOf(r, t.n)))}</span></div>}
        {r.draw && <div className="mt-3"><small className="mb-1 block text-[13px] text-muted">{L('Выигрышные билеты', 'Ұтқан билеттер', 'Winning tickets')}</small><span className="flex flex-wrap gap-1">{r.draw.wins.map(w => chip(w.n, w.shop === SM.D.me.shop))}</span></div>}
        <div className="mt-3 border-t border-line pt-1">
          {row(L('Призов', 'Жүлде саны', 'Prizes'), SM.num(r.prizes))}
          {row(L('Итоги', 'Қорытынды', 'Draw date'), SM.date(r.draw?.date ?? r.date))}
          {st === 'live' && row(enough ? L('Останется', 'Қалады', 'Left') : L('Не хватает', 'Жетпейді', 'Short by'), `${SM.num(Math.abs(pts - r.cost))} ${L('баллов', 'ұпай', 'pts')}`)}
        </div>
        {st === 'wait' && <p className="mt-3 text-[14px] text-muted">{L('Продажа билетов закрыта. Скоро назовём победителей.', 'Билет сату жабылды. Жеңімпаздарды жақында атаймыз.', 'Ticket sales are closed. Winners will be named soon.')}</p>}
        {r.draw && r.video && <a href={r.video} target="_blank" rel="noreferrer" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-canvas text-[15px] font-semibold text-brand"><Icon name="play" size={17} />{L('Видео розыгрыша', 'Ұтыс видеосы', 'Video of the draw')}</a>}
      </div>
    </Sheet>
  )
}
