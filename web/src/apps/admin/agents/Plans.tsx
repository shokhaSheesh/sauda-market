import { useState } from 'react'
import { Link } from 'react-router'
import { SM } from '../../../sm'
import { useSM, L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { monthTitle } from '../../../ui/MonthCalendar'
import { toast } from '../../../ui/Toast'
import { allRates, bonusOf, nextMonth, paidOf, planMonths, planOf, ranking, ratesOf, thisMonth, type MonthResult, type Rank } from '../../agent/agentData'
import { canEdit } from '../access'
import { ExcelList } from '../ui/Excel'
import { Btn, Card, Info, PageHead } from '../ui/Page'
import { QtyInput } from '../ui/QtyInput'
import { Table, type Column } from '../ui/Table'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { agentById, canPlan, setPaid, setPlan, setRates } from './agentsData'

/** «Выплачен 5 дек», «Не выплачен», or nothing while the month isn't over or there is no bonus. */
export function paidText(m: Pick<MonthResult, 'ym' | 'onboarded' | 'first' | 'rates'>, agent: string): string {
  const p = paidOf(m.ym, agent)
  if (m.ym >= thisMonth() || !bonusOf(m)) return ''
  return p ? `${L('Выплачен', 'Төленді', 'Paid')} ${SM.date(p.date)}` : L('Не выплачен', 'Төленбеген', 'Not paid')
}

type Row = Rank & { plan: number; bonus: number }

/** /admin/plans?ym= — plan, results and bonus of every agent for a month. */
export function Plans() {
  useSM()
  const { get, set } = useQuery(), months = planMonths(), ym = months.includes(get('ym')) ? get('ym') : thisMonth(), i = months.indexOf(ym)
  const [rates, setRatesOpen] = useState(false), [pay, setPay] = useState<Row | null>(null)
  const edit = canEdit('plans'), future = ym > thisMonth(), past = ym < thisMonth(), r = ratesOf(ym), next = allRates().find(x => x.from > thisMonth())
  const rows: Row[] = ranking(ym).filter(a => !future || !agentById(a.id)?.off).map(a => ({ ...a, plan: planOf(ym, a.id), bonus: bonusOf({ onboarded: a.n, first: a.first, rates: r }) }))
  const text = (a: Row) => paidText({ ym, onboarded: a.n, first: a.first, rates: r }, a.id), none = <span className="text-muted">—</span>
  const columns: Column<Row>[] = [
    ...(future ? [] : [{ id: 'place', title: L('Место', 'Орын', 'Place'), sort: (a: Row) => a.place, cell: (a: Row) => a.place }]),
    { id: 'name', title: L('Агент', 'Агент', 'Agent'), sort: a => a.name, cell: a => <><Link to={`/admin/agents/${a.id}?tab=months`} className="font-semibold hover:text-brand">{a.name}</Link><span className="block text-[13px] text-muted">{a.zone}</span></> },
    { id: 'plan', title: L('План подключений', 'Қосу жоспары', 'Connection plan'), sort: a => a.plan, cell: a => (edit && canPlan(ym) ? <QtyInput label={`${L('План', 'Жоспар', 'Plan')}: ${a.name}`} value={a.plan} onChange={n => setPlan(ym, a.id, n)} /> : a.plan) },
    ...(future ? [] : [
      { id: 'n', title: L('Подключено', 'Қосылды', 'Connected'), right: true, sort: (a: Row) => a.n, cell: (a: Row) => <span className={a.plan && a.n >= a.plan ? 'font-medium text-[#16803C]' : ''}>{a.n}</span> },
      { id: 'first', title: L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), right: true, sort: (a: Row) => a.first, cell: (a: Row) => a.first },
      { id: 'bonus', title: L('Бонус', 'Бонус', 'Bonus'), right: true, sort: (a: Row) => a.bonus, cell: (a: Row) => (a.bonus ? <b className="font-semibold">{SM.money(a.bonus)}</b> : none) },
    ] as Column<Row>[]),
    ...(past ? [{ id: 'pay', title: L('Выплата', 'Төлем', 'Payout'), sort: text, cell: (a: Row) => (!text(a) ? none : paidOf(ym, a.id) ? <span className="whitespace-nowrap text-[#16803C]">{text(a)}</span>
      : edit ? <button type="button" onClick={() => setPay(a)} className="font-medium text-brand hover:underline">{L('Отметить выплату', 'Төлемді белгілеу', 'Mark as paid')}</button> : <span className="text-[#A35A00]">{text(a)}</span>) }] : []),
  ]
  const arrow = 'grid size-10 place-items-center rounded-[10px] border border-line bg-white hover:bg-canvas disabled:opacity-40', go = (n: number) => set({ ym: months[i + n], sort: '' })
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Планы и бонусы', 'Жоспар мен бонус', 'Plans and bonuses')} actions={<>
        <ExcelList name={`${L('Планы и бонусы', 'Жоспар мен бонус', 'Plans and bonuses')} ${ym}`} rows={rows} columns={columns} cols={[
          [L('Агент', 'Агент', 'Agent'), a => a.name], [L('План', 'Жоспар', 'Plan'), a => a.plan], [L('Подключено', 'Қосылды', 'Connected'), a => a.n], [L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), a => a.first],
          [L('Место', 'Орын', 'Place'), a => (future ? '' : a.place)], [L('Бонус, ₸', 'Бонус, ₸', 'Bonus, ₸'), a => a.bonus], [L('Выплата', 'Төлем', 'Payout'), text]]} />
        {edit && <Btn onClick={() => setRatesOpen(true)}>{L('Изменить ставки', 'Мөлшерлемені өзгерту', 'Change rates')}</Btn>}
      </>} />
      <div className="flex items-center gap-2">
        <button type="button" className={arrow} disabled={!i} onClick={() => go(-1)} aria-label={L('Предыдущий месяц', 'Алдыңғы ай', 'Previous month')}><Icon name="chev-l" size={17} /></button>
        <button type="button" className={arrow} disabled={i === months.length - 1} onClick={() => go(1)} aria-label={L('Следующий месяц', 'Келесі ай', 'Next month')}><Icon name="chev-r" size={17} /></button>
        <b className="px-2 text-[16px] font-semibold">{monthTitle(ym)}</b>
      </div>
      <Card title={L('Ставки', 'Мөлшерлемелер', 'Rates')} className="max-w-[460px]">
        <Info k={L('За подключение', 'Қосқаны үшін', 'Per connection')}>{SM.money(r.onboard)}</Info>
        <Info k={L('За первый заказ', 'Алғашқы тапсырыс үшін', 'Per first order')}>{SM.money(r.first)}</Info>
        {next && next !== r && <p className="pt-1 text-[13px] text-muted">{monthTitle(next.from)}: {SM.money(next.onboard)} {L('и', 'және', 'and')} {SM.money(next.first)}</p>}
      </Card>
      <Table rows={rows} columns={columns} rowKey={a => a.id} empty={L('Агентов нет', 'Агент жоқ', 'No agents')} />
      {rates && <RatesDialog onClose={() => setRatesOpen(false)} />}
      {pay && (
        <Dialog title={L('Бонус выплачен?', 'Бонус төленді ме?', 'Bonus paid?')} onClose={() => setPay(null)}
          footer={<><Btn onClick={() => setPay(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" onClick={() => { setPaid(ym, pay.id); setPay(null); toast(L('Выплата отмечена', 'Төлем белгіленді', 'Marked as paid')) }}>{L('Да, выплачен', 'Иә, төленді', 'Yes, it’s paid')}</Btn></>}>
          <Info k={L('Агент', 'Агент', 'Agent')}>{pay.name}</Info><Info k={L('Месяц', 'Ай', 'Month')}>{monthTitle(ym)}</Info><Info k={L('Сумма', 'Сомасы', 'Amount')}><b className="font-semibold">{SM.money(pay.bonus)}</b></Info>
        </Dialog>
      )}
    </div>
  )
}

function RatesDialog({ onClose }: { onClose: () => void }) {
  const now = ratesOf(nextMonth()), [a, setA] = useState(String(now.onboard)), [b, setB] = useState(String(now.first))
  const ok = !!a && !!b && (+a !== now.onboard || +b !== now.first)
  const save = () => { if (!ok) return; setRates(+a, +b); onClose(); toast(L('Ставки сохранены', 'Мөлшерлемелер сақталды', 'Rates saved')) }
  return (
    <Dialog title={`${L('Ставки', 'Мөлшерлемелер', 'Rates')} · ${monthTitle(nextMonth())}`} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <div className="flex flex-col gap-2.5">
        <TextField autoFocus numeric label={L('За подключение, ₸', 'Қосқаны үшін, ₸', 'Per connection, ₸')} value={a} onChange={setA} onEnter={save} />
        <TextField numeric label={L('За первый заказ, ₸', 'Алғашқы тапсырыс үшін, ₸', 'Per first order, ₸')} value={b} onChange={setB} onEnter={save} />
        <p className="text-[13px] text-muted">{L('Действуют со следующего месяца. Прошлые бонусы не изменятся.', 'Келесі айдан бастап қолданылады. Өткен бонустар өзгермейді.', 'They apply from next month. Past bonuses don’t change.')}</p>
      </div>
    </Dialog>
  )
}
