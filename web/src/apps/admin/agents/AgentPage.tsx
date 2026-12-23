import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions, districtOf } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { monthTitle } from '../../../ui/MonthCalendar'
import { toast } from '../../../ui/Toast'
import { agentStats, allVisits, bonusOf, monthOf, paidOf, pastMonths, thisMonth, type MonthResult } from '../../agent/agentData'
import { activatedAt, clientsOf, orderCount, STAGE, stageOf, type Stage } from '../../agent/clientData'
import { can } from '../access'
import { lastOrder, type Client } from '../clients/clientsData'
import { accountText } from '../delivery/Couriers'
import { digits, phoneInput, phoneTaken } from '../delivery/deliveryData'
import { AccountCard, IssuedDialog, useAccount, type Issued } from '../ui/AccountCard'
import { DateField } from '../ui/DateField'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, Card, Info, PageHead, ReadOnly, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { PickList } from '../ui/PickList'
import { RadioList } from '../ui/RadioList'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { bossOf, canLead, staff } from '../../../sm/staff'
import { useQuery } from '../ui/useQuery'
import { agentById, moveClients, saveAgent, whyKeepAgent, working, type Agent } from './agentsData'
import { paidText } from './Plans'
import { VisitDialog } from './VisitDialog'
import { VisitTable } from './Visits'

const TABS = ['', 'clients', 'visits', 'months']

/** /admin/agents/new and /admin/agents/:id?tab= — account, clients, visits, results by month. */
export function AgentPage() {
  const { id } = useParams()
  return id && !agentById(id) ? <Navigate to="/admin/agents" replace /> : <Page key={id ?? 'new'} id={id} />
}

function Page({ id }: { id?: string }) {
  const SM = useSM()
  const back = useBack('/admin/agents'), { get, set } = useQuery()
  const a = id ? agentById(id) : undefined, tab = a && TABS.includes(get('tab')) ? get('tab') : ''
  const [f, setF] = useState({ name: a ? SM.nm(a.name) as string : '', phone: a?.phone ?? '', since: a?.since ?? SM.TODAY as string, areas: a?.areas ?? [], off: !!a?.off, boss: bossOf(a ?? {}, 'agents')?.id ?? '' })
  const [tried, setTried] = useState(false), [ask, setAsk] = useState<'move' | 'visit' | null>(null)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const acc = useAccount(id, f.name), [issued, setIssued] = useState<Issued | null>(null)
  const n = a ? clientsOf(a.id).length : 0, keep = a && !a.off ? whyKeepAgent(a.id) : ''
  const err = {
    name: f.name.trim().length < 2 ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : '',
    phone: digits(f.phone).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : phoneTaken(f.phone, id) ? L('Этот номер уже занят', 'Бұл нөмір бос емес', 'This number is already used') : '',
    areas: f.areas.length ? '' : L('Выберите хотя бы один район', 'Кемінде бір ауданды таңдаңыз', 'Choose at least one district'),
  }
  const save = () => {
    setTried(true)
    if (acc.bad || Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    // the name stays as it was unless it is edited
    const give = acc.save(saveAgent({ id, name: a && f.name.trim() === SM.nm(a.name) ? a.name : f.name.trim(), phone: f.phone, since: f.since, areas: f.areas, off: f.off && !keep, boss: f.boss }))
    savedToast(); setTried(false)
    if (give) setIssued(give)
    else if (!id) back()
  }
  const edit = can('agents', id ? 'edit' : 'create')
  const problem = (k: keyof typeof err) => tried && err[k] ? <p role="alert" className="-mt-1 px-1 text-[13px] text-[#D92D20]">{err[k]}</p> : null
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={a ? SM.nm(a.name) : L('Новый агент', 'Жаңа агент', 'New agent')} aside={a && <span className={`text-[15px] font-semibold ${a.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(a.off)}</span>}
        actions={<>
          {edit && n > 0 && (!tab || tab === 'clients') && <Btn onClick={() => setAsk('move')}>{L('Передать клиентов', 'Клиенттерді беру', 'Move clients')}</Btn>}
          {can('visits', 'create') && tab === 'visits' && !a?.off && n > 0 && <Btn look="primary" onClick={() => setAsk('visit')}>{L('Добавить визит', 'Сапар қосу', 'Add a visit')}</Btn>}
          {edit && !tab && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      {a && <Tabs value={tab} onPick={t => set({ tab: t, sort: '', q: '', stage: '' })} items={[
        { id: '', label: L('Данные', 'Деректер', 'Details') }, { id: 'clients', label: L('Клиенты', 'Клиенттер', 'Clients'), n }, { id: 'visits', label: L('Визиты', 'Сапарлар', 'Visits') }, { id: 'months', label: L('Результаты', 'Нәтижелер', 'Results') }]} />}
      {a && tab === 'clients' ? <AgentClients a={a} /> : a && tab === 'visits' ? <VisitTable of={allVisits().filter(v => v.agent === a.id)} name={`${L('Визиты', 'Сапарлар', 'Visits')} ${SM.nm(a.name)}`} hideAgent />
        : a && tab === 'months' ? <AgentMonths a={a} /> : (
        <ReadOnly on={!edit}><div className="grid grid-cols-2 items-start gap-4">
          <div className="flex flex-col gap-4">
            <Card title={L('Данные', 'Деректер', 'Details')}>
              <div className="flex flex-col gap-2.5 pt-1">
                <TextField autoFocus={!id} label={L('Имя и фамилия', 'Аты-жөні', 'Full name')} value={f.name} onChange={v => put({ name: v })} />{problem('name')}
                <TextField label={L('Телефон', 'Телефон', 'Phone')} value={f.phone} onChange={v => put({ phone: phoneInput(v) })} placeholder="+7 700 000 00 00" />{problem('phone')}
                <DateField label={L('Работает с', 'Жұмыс бастады', 'Since')} value={f.since} max={SM.TODAY} onChange={v => put({ since: v })} />
                <SelectField label={L('Руководитель', 'Басшы', 'Manager')} value={f.boss} options={staff().filter(x => canLead(x, 'agents') || x.id === f.boss).map((x): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => put({ boss: v })} />
              </div>
            </Card>
            <Card title={L('Районы', 'Аудандар', 'Districts')}>
              <PickList title={L('Районы', 'Аудандар', 'Districts')} items={dirOptions('districts', f.areas).map(([id, title]) => ({ id, title }))} value={f.areas} onChange={areas => put({ areas })} bad={tried && !!err.areas} />
              {tried && err.areas && <p role="alert" className="mt-2 text-[13px] text-[#D92D20]">{err.areas}</p>}
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <AccountCard app acc={acc} tried={tried} />
            <Card title={L('Статус', 'Күйі', 'Status')}>
              <RadioList label={L('Статус', 'Күйі', 'Status')} value={f.off ? 'off' : 'on'} onPick={v => put({ off: v === 'off' })} items={[
                { id: 'on', title: accountText() },
                { id: 'off', title: accountText(true), disabled: !!keep, sub: keep ? `${L('Нельзя отключить:', 'Өшіруге болмайды:', 'Can’t be turned off:')} ${keep}` : L('Не сможет войти в приложение', 'Қосымшаға кіре алмайды', 'Can’t sign in to the app') }]} />
            </Card>
            {a && <Month a={a} />}
          </div>
        </div></ReadOnly>
      )}
      {issued && <IssuedDialog app data={issued} name={f.name.trim()} onClose={() => { setIssued(null); if (!id) back() }} />}
      {a && ask === 'move' && <MoveDialog a={a} n={n} onClose={() => setAsk(null)} />}
      {a && ask === 'visit' && <VisitDialog agent={a.id} onClose={() => setAsk(null)} />}
    </div>
  )
}

function Month({ a }: { a: Agent }) {
  const SM = useSM()
  const k = agentStats(a.id)
  return (
    <Card title={monthTitle(thisMonth())}>
      <Info k={L('Подключено', 'Қосылды', 'Connected')}>{k.onboarded} {L('из', '/', 'of')} {k.plan}</Info>
      <Info k={L('Первые заказы', 'Алғашқы тапсырыстар', 'First orders')}>{k.first}</Info>
      <Info k={L('Место', 'Орын', 'Place')}>{k.place || ''}</Info>
      <Info k={L('Бонус', 'Бонус', 'Bonus')}><b className="font-semibold">{SM.money(k.bonus)}</b></Info>
      <Info k={L('Визиты сегодня', 'Бүгінгі сапар', 'Visits today')}>{k.visits > 0 && `${k.visitsDone} ${L('из', '/', 'of')} ${k.visits}`}</Info>
    </Card>
  )
}

function AgentClients({ a }: { a: Agent }) {
  const SM = useSM()
  const { get, set } = useQuery(), q = get('q').trim().toLowerCase(), none = <span className="text-muted">—</span>
  const name = (c: Client): string => SM.nm(c.name), area = (c: Client) => dirLabel('districts', districtOf(c.id)), stage = (c: Client) => STAGE[stageOf(c.id)]
  const rows = (clientsOf(a.id) as Client[]).filter(c => (!q || name(c).toLowerCase().includes(q)) && (!get('stage') || stageOf(c.id) === get('stage')))
  const columns: Column<Client>[] = [
    { id: 'name', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: c => <Link to={`/admin/clients/${c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(c)}</Link> },
    { id: 'area', title: L('Район', 'Аудан', 'District'), sort: area, cell: area },
    { id: 'since', title: L('Подключён', 'Қосылған', 'Connected'), sort: c => c.since ?? '', cell: c => activatedAt(c.id, true) ?? none },
    { id: 'orders', title: L('Заказов', 'Тапсырыс', 'Orders'), right: true, sort: c => orderCount(c.id), cell: c => orderCount(c.id) || none },
    { id: 'last', title: L('Последний заказ', 'Соңғы тапсырыс', 'Last order'), sort: c => lastOrder(c.id), cell: c => (lastOrder(c.id) ? SM.date(lastOrder(c.id)) : none) },
    { id: 'stage', title: L('Статус', 'Күйі', 'Status'), sort: c => stage(c).label(), cell: c => <span className={`font-medium ${stage(c).cls}`}>{stage(c).label()}</span> },
  ]
  return (
    <>
      <div className="flex items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название клиента', 'Клиент атауы', 'Client name')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('stage')} options={(Object.keys(STAGE) as Stage[]).map((s): [string, string] => [s, STAGE[s].label()])} onPick={v => set({ stage: v })} />
        <ClearFilters keys={['q', 'stage']} />
        <span className="ml-auto"><ExcelList name={`${L('Клиенты', 'Клиенттер', 'Clients')} ${SM.nm(a.name)}`} rows={rows} columns={columns} cols={[
          [L('Клиент', 'Клиент', 'Client'), name], [L('Телефон', 'Телефон', 'Phone'), c => c.phone], [L('Район', 'Аудан', 'District'), area], [L('Подключён', 'Қосылған', 'Connected'), c => c.since ?? ''],
          [L('Заказов', 'Тапсырыс', 'Orders'), c => orderCount(c.id)], [L('Последний заказ', 'Соңғы тапсырыс', 'Last order'), c => lastOrder(c.id)], [L('Статус', 'Күйі', 'Status'), c => stage(c).label()]]} /></span>
      </div>
      <Table rows={rows} columns={columns} rowKey={c => c.id} to={c => `/admin/clients/${c.id}`} empty={L('Клиентов нет', 'Клиент жоқ', 'No clients')} />
    </>
  )
}

function AgentMonths({ a }: { a: Agent }) {
  const SM = useSM()
  const rows = [monthOf(thisMonth(), a.id), ...pastMonths(a.id)], pay = (m: MonthResult) => paidText(m, a.id)
  const columns: Column<MonthResult>[] = [
    { id: 'ym', title: L('Месяц', 'Ай', 'Month'), sort: m => m.ym, cell: m => <Link to={`/admin/plans?ym=${m.ym}`} className="font-semibold hover:text-brand">{monthTitle(m.ym)}</Link> },
    { id: 'done', title: L('Подключено / план', 'Қосылды / жоспар', 'Connected / plan'), right: true, sort: m => m.onboarded, cell: m => <span className={m.plan && m.onboarded >= m.plan ? 'font-medium text-[#16803C]' : ''}>{m.onboarded} / {m.plan}</span> },
    { id: 'first', title: L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), right: true, sort: m => m.first, cell: m => m.first },
    { id: 'place', title: L('Место', 'Орын', 'Place'), right: true, sort: m => m.place, cell: m => m.place || '—' },
    { id: 'bonus', title: L('Бонус', 'Бонус', 'Bonus'), right: true, sort: bonusOf, cell: m => <b className="font-semibold">{SM.money(bonusOf(m))}</b> },
    { id: 'pay', title: L('Выплата', 'Төлем', 'Payout'), cell: m => <span className={paidOf(m.ym, a.id) ? 'text-[#16803C]' : 'text-muted'}>{pay(m)}</span> },
  ]
  return (
    <>
      <div className="flex justify-end"><ExcelList name={`${L('Результаты', 'Нәтижелер', 'Results')} ${SM.nm(a.name)}`} rows={rows} columns={columns} cols={[
        [L('Месяц', 'Ай', 'Month'), m => monthTitle(m.ym)], [L('Подключено', 'Қосылды', 'Connected'), m => m.onboarded], [L('План', 'Жоспар', 'Plan'), m => m.plan], [L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), m => m.first],
        [L('Место', 'Орын', 'Place'), m => m.place], [L('Бонус, ₸', 'Бонус, ₸', 'Bonus, ₸'), bonusOf], [L('Выплата', 'Төлем', 'Payout'), pay]]} /></div>
      <Table rows={rows} columns={columns} rowKey={m => m.ym} empty={L('Результатов ещё нет', 'Нәтиже әлі жоқ', 'No results yet')} />
    </>
  )
}

function MoveDialog({ a, n, onClose }: { a: Agent; n: number; onClose: () => void }) {
  const SM = useSM()
  const [to, setTo] = useState('')
  const save = () => { moveClients(a.id, to); onClose(); toast(L('Клиенты переданы', 'Клиенттер берілді', 'Clients moved')) }
  return (
    <Dialog title={`${L('Передать клиентов', 'Клиенттерді беру', 'Move clients')}: ${n}`} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!to} onClick={save}>{L('Передать', 'Беру', 'Move')}</Btn></>}>
      <RadioList label={L('Агент', 'Агент', 'Agent')} value={to} onPick={setTo} items={working().filter(x => x.id !== a.id).map(x => ({ id: x.id, title: SM.nm(x.name), sub: x.areas.map(d => dirLabel('districts', d)).join(', ') }))} />
      <p className="mt-3 text-[13px] text-muted">{L('Все клиенты и их запланированные визиты перейдут к новому агенту. Прошлые результаты и бонусы останутся.', 'Барлық клиент пен жоспарланған сапарлар жаңа агентке өтеді. Өткен нәтижелер мен бонустар қалады.', 'All clients and their planned visits go to the new agent. Past results and bonuses stay.')}</p>
    </Dialog>
  )
}
