import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { raffle, raffleState, ticketsOf, winOf, type Raffle, type Ticket } from '../../../sm/raffles'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { can, who } from '../access'
import { Photos } from '../catalog/Photos'
import { NameFields, Problem } from '../catalog/SkuFields'
import { LangTabs, type Lang } from '../catalog/Specs'
import { DateField } from '../ui/DateField'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, SearchBox } from '../ui/Filters'
import { Btn, Card, Info, PageHead, ReadOnly, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Table, type Column } from '../ui/Table'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { blank, cancelRaffle, drawRaffle, dropRaffle, givePrize, RAFFLE_STATE, saveRaffle, saveVideo, shopsIn } from './raffleData'

/** /admin/raffles/new and /admin/raffles/:id. Editable until the draw; after it — winners and the video. */
export function RafflePage() {
  const { id } = useParams(), r = id ? raffle(id) : undefined
  if (id && !r) return <Navigate to="/admin/raffles" replace />
  return r && ['done', 'off'].includes(raffleState(r)) ? <PastRaffle r={r} /> : <RaffleForm key={id ?? 'new'} was={r} />
}

const State = ({ r }: { r: Raffle }) => { const s = RAFFLE_STATE[raffleState(r)]; return <span className={`whitespace-nowrap text-[15px] font-semibold ${s.cls}`}>{s.t()}</span> }

function RaffleForm({ was }: { was?: Raffle }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/raffles')
  const [f, setF] = useState<Raffle>(() => structuredClone(was ?? blank())), [cost, setCost] = useState(was ? String(was.cost) : ''), [prizes, setPrizes] = useState(String(f.prizes)), [lang, setLang] = useState<Lang>('ru')
  const [tried, setTried] = useState(false), [ask, setAsk] = useState<'' | 'draw' | 'cancel' | 'drop'>('')
  const put = (p: Partial<Raffle>) => setF(o => ({ ...o, ...p }))
  const list = was ? ticketsOf(was.id) : [], clients = shopsIn(list).length, spent = list.reduce((s, t) => s + t.cost, 0), wait = was && raffleState(was) === 'wait'
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
  const err = { t: f.t.ru.trim() ? '' : need, cost: +cost ? '' : need, prizes: +prizes ? '' : need, date: !f.date ? need : f.date <= SM.TODAY && f.date !== was?.date ? L('Дата должна быть позже сегодняшней', 'Күні бүгіннен кейін болуы керек', 'The date must be after today') : '' }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    const id = saveRaffle({ ...f, cost: +cost, prizes: +prizes })
    savedToast()
    if (!was) nav(`/admin/raffles/${id}`, { replace: true })
  }
  const bad = (k: keyof typeof err) => <Problem>{tried && err[k]}</Problem>
  const close = () => setAsk('')
  const edit = can('raffles', was ? 'edit' : 'create'), no = <Btn onClick={close}>{L('Назад', 'Артқа', 'Back')}</Btn>
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={was ? SM.tx(was.t) : L('Новый розыгрыш', 'Жаңа ұтыс', 'New prize draw')} aside={was && <State r={was} />} actions={<>
        {was && can('raffles', 'delete') && (list.length ? <Btn className="text-[#D92D20]" onClick={() => setAsk('cancel')}>{L('Отменить розыгрыш', 'Ұтысты тоқтату', 'Cancel the draw')}</Btn> : <Btn className="text-[#D92D20]" onClick={() => setAsk('drop')}>{L('Удалить', 'Жою', 'Delete')}</Btn>)}
        {edit && <Btn look={wait && list.length ? 'plain' : 'primary'} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        {edit && wait && list.length > 0 && <Btn look="primary" onClick={() => setAsk('draw')}>{L('Провести розыгрыш', 'Ұтысты өткізу', 'Run the draw')}</Btn>}
      </>} />
      <ReadOnly on={!edit}><div className="grid grid-cols-2 items-start gap-4">
        <Card title={L('Приз', 'Жүлде', 'Prize')}>
          <div className="flex flex-col gap-2.5 pt-1">
            <NameFields label={L('Название', 'Атауы', 'Name')} value={f.t} onChange={t => put({ t })} error={tried ? err.t : ''} />
            <div className="mt-1 flex items-center justify-between"><span className="text-[14px] font-medium">{L('Описание', 'Сипаттама', 'Description')}</span><LangTabs lang={lang} onPick={setLang} /></div>
            <textarea rows={2} value={f.d[lang]} placeholder={lang === 'ru' ? '' : f.d.ru} onChange={e => put({ d: { ...f.d, [lang]: e.target.value } })} aria-label={L('Описание', 'Сипаттама', 'Description')} className="w-full resize-y rounded-[10px] border border-line px-3 py-2 text-[14px] leading-5 outline-none placeholder:text-[#C4C6CC] focus:border-brand" />
            <span className="text-[14px] font-medium">{L('Картинка', 'Сурет', 'Picture')}</span>
            <Photos photos={f.img ? [f.img] : []} onChange={(add, next) => put({ img: add[0] ?? next?.[0] ?? '' })} />
          </div>
        </Card>
        <div className="flex flex-col gap-4">
          <Card title={L('Условия', 'Шарттары', 'Terms')}>
            <div className="flex flex-col gap-2.5 pt-1">
              {list.length ? <p className="flex h-10 items-center justify-between rounded-[10px] bg-canvas px-3 text-[14px]"><span className="text-muted">{L('Цена билета, баллов', 'Билет бағасы, ұпай', 'Ticket price, points')}</span><b className="font-medium">{SM.num(was!.cost)}</b></p>
                : <div><TextField numeric label={L('Цена билета, баллов', 'Билет бағасы, ұпай', 'Ticket price, points')} value={cost} onChange={setCost} />{bad('cost')}</div>}
              {list.length > 0 && <p className="px-1 text-[13px] text-muted">{L('Билеты уже куплены, поэтому цену изменить нельзя.', 'Билеттер сатылған, сондықтан бағаны өзгертуге болмайды.', 'Tickets are already sold, so the price can’t change.')}</p>}
              <div><TextField numeric label={L('Сколько призов', 'Неше жүлде', 'Number of prizes')} value={prizes} onChange={setPrizes} />{bad('prizes')}</div>
              <div><DateField label={L('Дата розыгрыша', 'Ұтыс күні', 'Draw date')} value={f.date} min={SM.addDays(SM.TODAY, 1)} onChange={date => put({ date })} />{bad('date')}</div>
              <p className="px-1 text-[13px] text-muted">{L('Билеты продаются до этого дня. Один клиент может выиграть один приз.', 'Билеттер осы күнге дейін сатылады. Бір клиент бір жүлде ұта алады.', 'Tickets are sold until that day. One client can win one prize.')}</p>
            </div>
          </Card>
          {was && <Card title={L('Билеты', 'Билеттер', 'Tickets')}><Info k={L('Продано', 'Сатылды', 'Sold')}>{list.length}</Info><Info k={L('Клиенты', 'Клиенттер', 'Clients')}>{clients}</Info><Info k={L('Потрачено баллов', 'Жұмсалған ұпай', 'Points spent')}>{SM.num(spent)}</Info></Card>}
        </div>
      </div></ReadOnly>
      {was && list.length > 0 && <Tickets r={was} list={list} />}
      {ask === 'draw' && <Dialog title={L('Провести розыгрыш?', 'Ұтысты өткізу керек пе?', 'Run the draw?')} onClose={close} footer={<>{no}<Btn look="primary" onClick={() => { drawRaffle(was!.id); toast(L('Победители выбраны', 'Жеңімпаздар анықталды', 'Winners chosen')) }}>{L('Провести', 'Өткізу', 'Run')}</Btn></>}>
        <Info k={L('Билеты', 'Билеттер', 'Tickets')}>{list.length}</Info><Info k={L('Клиенты', 'Клиенттер', 'Clients')}>{clients}</Info><Info k={L('Призов', 'Жүлде саны', 'Prizes')}>{was!.prizes}</Info>
        {clients < was!.prizes && <p className="mt-2 text-[14px] text-[#B45309]">{L('Клиентов меньше, чем призов: часть призов останется.', 'Клиент жүлдеден аз: жүлденің бір бөлігі қалады.', 'Fewer clients than prizes: some prizes will be left.')}</p>}
        <p className="mt-2 text-[14px] text-muted">{L('Победителей выберет случай. Отменить результат нельзя.', 'Жеңімпаздар кездейсоқ таңдалады. Нәтижені қайтаруға болмайды.', 'Winners are picked at random. The result can’t be undone.')}</p>
      </Dialog>}
      {ask === 'cancel' && <Dialog title={L('Отменить розыгрыш?', 'Ұтысты тоқтату керек пе?', 'Cancel the draw?')} onClose={close} footer={<>{no}<Btn look="danger" onClick={() => { cancelRaffle(was!.id); toast(L('Розыгрыш отменён, баллы возвращены', 'Ұтыс тоқтатылды, ұпайлар қайтарылды', 'Draw cancelled, points returned')) }}>{L('Отменить розыгрыш', 'Ұтысты тоқтату', 'Cancel the draw')}</Btn></>}>
        <p className="text-[15px]">{L(`Вернём ${SM.num(spent)} баллов. Клиентов: ${clients}.`, `${SM.num(spent)} ұпай қайтарамыз. Клиент: ${clients}.`, `${SM.num(spent)} points will be returned. Clients: ${clients}.`)}</p>
      </Dialog>}
      {ask === 'drop' && <Dialog title={L('Удалить розыгрыш?', 'Ұтысты жою керек пе?', 'Delete the draw?')} onClose={close} footer={<>{no}<Btn look="danger" onClick={() => { nav('/admin/raffles', { replace: true }); dropRaffle(was!.id); toast(L('Розыгрыш удалён', 'Ұтыс жойылды', 'Draw deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}><p className="text-[15px]">{SM.tx(was!.t)}</p></Dialog>}
    </div>
  )
}

function PastRaffle({ r }: { r: Raffle }) {
  const SM = useSM()
  const edit = can('raffles', 'edit'), back = useBack('/admin/raffles'), list = ticketsOf(r.id), src = SM.photo(r.img)
  const [video, setVideo] = useState(r.video ?? ''), [tried, setTried] = useState(false), bad = !!video.trim() && !/^https?:\/\/\S+\.\S+/.test(video.trim())
  const save = () => { setTried(true); if (bad) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return } saveVideo(r.id, video.trim()); savedToast() }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={SM.tx(r.t)} aside={<State r={r} />} actions={r.draw && edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <div className="grid grid-cols-2 items-start gap-4">
        {r.draw && <div className="flex flex-col gap-4">
          <Card title={L('Победители', 'Жеңімпаздар', 'Winners')}>
            {r.draw.wins.map(w => { const s = SM.shop(w.shop); return (
              <div key={w.n} className="flex items-center gap-3 border-b border-line py-3 text-[14px] last:border-b-0">
                <span className="min-w-0 flex-1"><Link to={`/admin/clients/${w.shop}`} className="font-semibold hover:text-brand">{SM.nm(s.name)}</Link><span className="block text-[13px] text-muted">№{w.n} · {SM.nm(s.owner)} · {s.phone}</span></span>
                {w.given ? <span className="text-right font-medium text-[#16803C]">{L('Приз вручён', 'Жүлде берілді', 'Handed over')}<span className="block text-[13px] font-normal text-muted">{SM.date(w.given.date)} · {who(w.given.by)}</span></span>
                  : edit && <Btn onClick={() => { givePrize(r.id, w.n); toast(L('Приз вручён', 'Жүлде берілді', 'Prize handed over')) }}>{L('Вручить приз', 'Жүлдені беру', 'Hand over')}</Btn>}
              </div>) })}
          </Card>
          <Card title={L('Видео розыгрыша', 'Ұтыс видеосы', 'Video of the draw')}>
            <ReadOnly on={!edit}><TextField label={L('Ссылка', 'Сілтеме', 'Link')} value={video} onChange={setVideo} onEnter={save} placeholder="https://…" /></ReadOnly><Problem>{tried && bad && L('Вставьте полную ссылку, с https://', 'Толық сілтемені қойыңыз, https:// бірге', 'Paste the full link, with https://')}</Problem>
            <p className="mt-2 px-1 text-[13px] text-muted">{L('Клиенты откроют его из результатов розыгрыша.', 'Клиенттер оны ұтыс нәтижесінен ашады.', 'Clients open it from the draw’s results.')}</p>
          </Card>
        </div>}
        <Card title={L('Розыгрыш', 'Ұтыс', 'Draw')}>
          {src && <img src={src} alt="" className="mx-auto mb-2 h-[140px] object-contain" />}
          {r.draw && <Info k={L('Проведён', 'Өткізілді', 'Run')}>{SM.date(r.draw.date, true)}, {r.draw.tm} · {who(r.draw.by)}</Info>}
          {r.cancel && <><Info k={L('Отменён', 'Тоқтатылды', 'Cancelled')}>{SM.date(r.cancel.date, true)} · {who(r.cancel.by)}</Info><Info k={L('Возвращено баллов', 'Қайтарылған ұпай', 'Points returned')}>{SM.num(list.reduce((s, t) => s + t.cost, 0))}</Info></>}
          <Info k={L('Призов', 'Жүлде саны', 'Prizes')}>{r.prizes}</Info><Info k={L('Цена билета, баллов', 'Билет бағасы, ұпай', 'Ticket price, points')}>{SM.num(r.cost)}</Info>
          <Info k={L('Продано билетов', 'Сатылған билет', 'Tickets sold')}>{list.length}</Info><Info k={L('Клиенты', 'Клиенттер', 'Clients')}>{shopsIn(list).length}</Info><Info k={L('Описание', 'Сипаттама', 'Description')}>{SM.tx(r.d)}</Info>
        </Card>
      </div>
      {list.length > 0 && <Tickets r={r} list={list} />}
    </div>
  )
}

function Tickets({ r, list }: { r: Raffle; list: Ticket[] }) {
  const SM = useSM()
  const { get, set } = useQuery(), q = get('q').trim().toLowerCase(), name = (t: Ticket): string => SM.nm(SM.shop(t.shop).name)
  const rows = [...list].reverse().filter(t => !q || `${name(t)} ${t.n}`.toLowerCase().includes(q)), won = (t: Ticket) => (winOf(r, t.n) ? L('Выиграл', 'Ұтты', 'Won') : '')
  const columns: Column<Ticket>[] = [
    { id: 'n', title: L('Билет', 'Билет', 'Ticket'), sort: t => t.n, cell: t => <b className="font-semibold">№{t.n}</b> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: t => <Link to={`/admin/clients/${t.shop}`} className="hover:text-brand">{name(t)}</Link> },
    { id: 'date', title: L('Куплен', 'Сатып алынды', 'Bought'), sort: t => t.date + t.tm, cell: t => `${SM.date(t.date)}, ${t.tm}` },
    { id: 'cost', title: L('Баллы', 'Ұпайлар', 'Points'), right: true, sort: t => t.cost, cell: t => SM.num(t.cost) },
    ...(r.draw ? [{ id: 'won', title: L('Результат', 'Нәтиже', 'Result'), sort: won, cell: (t: Ticket) => <span className="font-medium text-[#16803C]">{won(t)}</span> }] : []),
  ]
  return (
    <>
      <div className="flex items-center gap-2">
        <h2 className="mr-2 text-[18px] font-bold tracking-[-0.2px]">{L('Билеты', 'Билеттер', 'Tickets')}</h2>
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Клиент, номер билета', 'Клиент, билет нөмірі', 'Client, ticket number')} /><ClearFilters keys={['q']} />
        <span className="ml-auto"><ExcelList name={`${L('Билеты', 'Билеттер', 'Tickets')} ${SM.tx(r.t)}`} rows={rows} columns={columns} cols={[[L('Билет', 'Билет', 'Ticket'), t => t.n], [L('Клиент', 'Клиент', 'Client'), name], [L('Куплен', 'Сатып алынды', 'Bought'), t => `${t.date}T${t.tm}`], [L('Баллы', 'Ұпайлар', 'Points'), t => t.cost], [L('Результат', 'Нәтиже', 'Result'), won]]} /></span>
      </div>
      <Table rows={rows} columns={columns} rowKey={t => t.n} empty={L('Билетов не найдено', 'Билет табылмады', 'No tickets found')} />
    </>
  )
}
