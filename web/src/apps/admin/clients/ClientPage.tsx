import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { activatedAt, connectedBy, orderCount, ownerName, ownerOf, STAGE, stageOf } from '../../agent/clientData'
import { areaOf } from '../../shop/storePoint'
import { streetOf } from '../../shop/orderPoint'
import { staffRole } from '../../shop/Staff'
import { team } from '../../shop/team'
import { canEdit, canSee, roleName, type AdminRole } from '../access'
import { digits, phoneInput } from '../delivery/deliveryData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { Tabs } from '../ui/Tabs'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { blockedText } from './Clients'
import { ClientBonuses, ClientInvoices, ClientOrders, ClientVisits } from './ClientTabs'
import { approvePoint, binTaken, clientById, clientPoints, formOf, isLead, lastOrder, phoneTaken, saveClient, setAgent, setBlocked, type Client, type Form } from './clientsData'

const TABS = ['', 'orders', 'bonuses', 'invoices', 'visits']

/** /admin/clients/:id?tab= — details, orders, cashback, invoices and visits of one client. */
export function ClientPage() {
  const { id = '' } = useParams()
  const c = clientById(id)
  return c ? <Page key={id} c={c} /> : <Navigate to="/admin/clients" replace />
}

function Page({ c }: { c: Client }) {
  const SM = useSM()
  const back = useBack('/admin/clients'), { get, set } = useQuery()
  const [f, setF] = useState<Form>(() => formOf(c))
  const [tried, setTried] = useState(false)
  const [ask, setAsk] = useState<'agent' | 'block' | null>(null)
  const tab = TABS.includes(get('tab')) ? get('tab') : '', edit = canEdit('clients'), st = STAGE[stageOf(c.id)]
  const need = (v: string) => (v.trim().length < 2 ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : '')
  const err: Partial<Record<keyof Form, string>> = {
    name: need(f.name), legal: need(f.legal), owner: need(f.owner), addr: need(f.addr), limit: f.limit ? '' : L('Укажите сумму, можно 0', 'Соманы көрсетіңіз, 0 болады', 'Enter an amount, 0 is fine'),
    bin: f.bin.length < 12 ? L('Нужно 12 цифр', '12 сан керек', '12 digits needed') : binTaken(f.bin, c.id) ? L('Этот БИН уже у другого клиента', 'Бұл БСН басқа клиентте бар', 'Another client has this BIN') : '',
    phone: digits(f.phone).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : phoneTaken(f.phone, c.id) ? L('Этот номер уже занят', 'Бұл нөмір бос емес', 'This number is already used') : '',
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    saveClient(c.id, f); savedToast()
  }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={SM.nm(c.name)} aside={<span className={`whitespace-nowrap text-[15px] font-semibold ${c.blocked ? 'text-[#D92D20]' : st.cls}`}>{c.blocked ? blockedText() : st.label()}</span>} sub={dirLabel('outletTypes', c.type)}
        actions={edit && <>
          {c.blocked
            ? <Btn onClick={() => { setBlocked(c.id, null); toast(L('Клиент разблокирован', 'Клиент бұғаттан шығарылды', 'Client unblocked')) }}>{L('Разблокировать', 'Бұғаттан шығару', 'Unblock')}</Btn>
            : <Btn className="text-[#D92D20]" onClick={() => setAsk('block')}>{L('Заблокировать', 'Бұғаттау', 'Block')}</Btn>}
          <Btn onClick={() => setAsk('agent')}>{L('Сменить агента', 'Агентті ауыстыру', 'Change agent')}</Btn>
          {!tab && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      <Tabs value={tab} onPick={t => set({ tab: t, sort: '' })} items={[
        { id: '', label: L('Данные', 'Деректер', 'Details') }, { id: 'orders', label: L('Заказы', 'Тапсырыстар', 'Orders') }, { id: 'bonuses', label: L('Кешбек и баллы', 'Кешбэк пен ұпай', 'Cashback and points') },
        { id: 'invoices', label: L('Счета', 'Шоттар', 'Invoices') }, { id: 'visits', label: L('Визиты', 'Сапарлар', 'Visits') }]} />
      {tab === 'orders' ? <ClientOrders c={c} /> : tab === 'bonuses' ? <ClientBonuses c={c} /> : tab === 'invoices' ? <ClientInvoices c={c} /> : tab === 'visits' ? <ClientVisits c={c} />
        : <Details c={c} f={f} put={p => setF(o => ({ ...o, ...p }))} err={tried ? err : {}} edit={edit} />}
      {ask === 'agent' && <AgentDialog c={c} onClose={() => setAsk(null)} />}
      {ask === 'block' && <BlockDialog c={c} onClose={() => setAsk(null)} />}
    </div>
  )
}

function Details({ c, f, put, err, edit }: { c: Client; f: Form; put: (p: Partial<Form>) => void; err: Partial<Record<keyof Form, string>>; edit: boolean }) {
  const SM = useSM()
  const text = (k: keyof Form, label: string, clean: (v: string) => string = v => v, more = {}) => edit
    ? <div key={k}><TextField label={label} value={f[k]} onChange={v => put({ [k]: clean(v) })} {...more} />{err[k] && <p role="alert" className="mt-1 px-1 text-[13px] text-[#D92D20]">{err[k]}</p>}</div>
    : <Info key={k} k={label}>{k === 'limit' ? SM.money(c.limit) : f[k]}</Info>
  const pick = (k: 'type' | 'till' | 'area', label: string, dir: 'outletTypes' | 'tills' | 'districts') => edit
    ? <SelectField key={k} label={label} value={f[k]} options={dirOptions(dir)} onPick={v => put({ [k]: v })} /> : <Info key={k} k={label}>{dirLabel(dir, f[k])}</Info>
  const col = edit ? 'flex flex-col gap-2.5 pt-1' : '', lead = isLead(c), owes = SM.debtOpen(c.id), mine = c.id === SM.D.me.shop
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
      <div className="flex flex-col gap-4">
        <Card title={L('Компания', 'Компания', 'Company')}><div className={col}>
          {text('name', L('Название точки', 'Нүкте атауы', 'Outlet name'))}
          {text('legal', L('Юрлицо', 'Заңды тұлға', 'Legal entity'))}
          {text('bin', L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN'), v => v.replace(/\D/g, '').slice(0, 12))}
          {pick('type', L('Тип точки', 'Нүкте түрі', 'Outlet type'), 'outletTypes')}
          {pick('till', L('Касса', 'Касса', 'Till'), 'tills')}
          {pick('area', L('Район', 'Аудан', 'District'), 'districts')}
          {text('addr', L('Адрес', 'Мекенжай', 'Address'))}
        </div></Card>
        <Card title={L('Владелец', 'Иесі', 'Owner')}><div className={col}>
          {text('owner', L('Имя и фамилия', 'Аты-жөні', 'Full name'))}
          {text('phone', L('Телефон', 'Телефон', 'Phone'), phoneInput, { placeholder: '+7 700 000 00 00' })}
          {edit && <p className="px-1 text-[13px] text-muted">{L('По этому номеру владелец входит в приложение.', 'Иесі қосымшаға осы нөмірмен кіреді.', 'The owner signs in to the app with this number.')}</p>}
        </div></Card>
        <Card title={L('Условия', 'Шарттар', 'Terms')}><div className={col}>
          {text('limit', edit ? L('Лимит отсрочки, ₸', 'Кейінге қалдыру лимиті, ₸', 'Deferral limit, ₸') : L('Лимит отсрочки', 'Кейінге қалдыру лимиті', 'Deferral limit'), v => v, { numeric: true })}
        </div></Card>
      </div>
      <div className="flex flex-col gap-4">
        {c.blocked && (
          <Card title={blockedText()}>
            <Info k={L('Причина', 'Себебі', 'Reason')}>{c.blocked.why}</Info>
            <Info k={L('Когда', 'Қашан', 'When')}>{SM.date(c.blocked.date)}, {c.blocked.tm}</Info>
            <Info k={L('Кто', 'Кім', 'Who')}>{roleName(c.blocked.by as AdminRole)}</Info>
          </Card>
        )}
        <Card>
          <Info k={L('Агент', 'Агент', 'Agent')}>{canSee('agents') ? <Link to={`/admin/agents/${ownerOf(c.id)}`} className="text-brand hover:underline">{ownerName(c.id)}</Link> : ownerName(c.id)}</Info>
          <Info k={L('Подключён', 'Қосылған', 'Connected')}>{!lead && activatedAt(c.id, true)}</Info>
          <Info k={L('Подключил', 'Қосқан', 'Connected by')}>{connectedBy(c.id)}</Info>
          {!lead && <>
            <Info k={L('Уровень', 'Деңгей', 'Tier')}>{SM.lvlName(SM.level(c.id))}</Info>
            <Info k={L('Закупки за месяц', 'Айлық сатып алу', 'Bought this month')}>{SM.money(SM.vol90(c.id))}</Info>
            <Info k={L('Заказов', 'Тапсырыс', 'Orders')}>{orderCount(c.id)}</Info>
            <Info k={L('Последний заказ', 'Соңғы тапсырыс', 'Last order')}>{lastOrder(c.id) && SM.date(lastOrder(c.id))}</Info>
            <Info k={L('Долг', 'Қарыз', 'Debt')}>{owes > 0 && SM.money(owes)}</Info>
          </>}
        </Card>
        <Card title={L('Точки доставки', 'Жеткізу нүктелері', 'Delivery points')}>
          {clientPoints(c.id).map(p => (
            <div key={p.id} className="border-b border-line py-2.5 text-[14px] last:border-b-0 last:pb-0">
              <b className="block font-semibold">{SM.nm(SM.tx(p))}</b>{streetOf(p)}
              <span className="block text-[13px] text-muted">{dirLabel('districts', areaOf(p))}{p.note && ` · ${p.note}`}</span>
              {p.pending && <span className="mt-1 flex items-center justify-between text-[13px]"><span className="font-medium text-[#A35A00]">{L('На проверке', 'Тексерілуде', 'Being checked')}</span>
                {edit && <button type="button" onClick={() => { approvePoint(p.id); toast(L('Точка подтверждена', 'Нүкте расталды', 'Point approved')) }} className="font-medium text-brand hover:underline">{L('Подтвердить', 'Растау', 'Approve')}</button>}</span>}
            </div>
          ))}
        </Card>
        {mine && (
          <Card title={L('Сотрудники', 'Қызметкерлер', 'Staff')}>
            {team().map(m => (
              <div key={m.id} className="border-b border-line py-2.5 text-[14px] last:border-b-0 last:pb-0">
                <span className="flex justify-between gap-3"><b className="font-semibold">{SM.nm(m.name)}</b><span className="text-muted">{staffRole(m.role)}</span></span>
                <span className="text-[13px] text-muted">{m.phone}{m.invited && ` · ${L('Приглашение отправлено', 'Шақыру жіберілді', 'Invite sent')}`}</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}

function AgentDialog({ c, onClose }: { c: Client; onClose: () => void }) {
  const SM = useSM()
  const now = ownerOf(c.id) ?? '', [to, setTo] = useState(now)
  const save = () => { setAgent(c.id, to); onClose(); toast(L('Агент изменён', 'Агент ауыстырылды', 'Agent changed')) }
  return (
    <Dialog title={L('Сменить агента', 'Агентті ауыстыру', 'Change agent')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!to || to === now} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <RadioList label={L('Агент', 'Агент', 'Agent')} value={to} onPick={setTo} items={SM.agents().filter((a: any) => !a.off).map((a: any) => ({ id: a.id, title: SM.nm(a.name), sub: a.id === now ? L('сейчас', 'қазір', 'now') : undefined }))} />
      <p className="mt-3 text-[13px] text-muted">{L('Клиент и запланированные визиты перейдут к новому агенту.', 'Клиент пен жоспарланған сапарлар жаңа агентке өтеді.', 'The client and the planned visits go to the new agent.')}</p>
    </Dialog>
  )
}

function BlockDialog({ c, onClose }: { c: Client; onClose: () => void }) {
  const [why, setWhy] = useState('')
  const save = () => { if (!why.trim()) return; setBlocked(c.id, why); onClose(); toast(L('Клиент заблокирован', 'Клиент бұғатталды', 'Client blocked')) }
  return (
    <Dialog title={L('Заблокировать клиента?', 'Клиентті бұғаттау керек пе?', 'Block this client?')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" disabled={!why.trim()} onClick={save}>{L('Заблокировать', 'Бұғаттау', 'Block')}</Btn></>}>
      <p className="mb-3 text-[14px]">{L('Клиент не сможет оформлять новые заказы. Уже оформленные доставим.', 'Клиент жаңа тапсырыс бере алмайды. Рәсімделгендері жеткізіледі.', 'The client can’t place new orders. Orders already placed will be delivered.')}</p>
      <TextField autoFocus label={L('Причина', 'Себебі', 'Reason')} value={why} onChange={setWhy} onEnter={save} />
    </Dialog>
  )
}
