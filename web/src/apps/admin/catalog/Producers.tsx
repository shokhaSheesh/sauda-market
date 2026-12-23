import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { toast } from '../../../ui/Toast'
import { can, seesIncome } from '../access'
import { digits, phoneInput } from '../delivery/deliveryData'
import { DateField } from '../ui/DateField'
import { ExcelList, type Cols } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { Table, type Column } from '../ui/Table'
import { TextField } from '../ui/TextField'
import { TimeField } from '../ui/TimeField'
import { useQuery } from '../ui/useQuery'
import { decimal, toNum } from './cardForm'
import { RateExceptions, toEx, type ExRow } from './RateExceptions'
import { boughtThisMonth, brands, exKey, exName, exNext, exNow, deleteProducer, producers, producerUsed, productsOf, rateNext, rateNow, same, saveProducer, tomorrow, type Producer } from './catalogData'
import { Problem } from './SkuFields'

const stateText = (off?: boolean) => (off ? L('На паузе', 'Кідірісте', 'Paused') : L('Работает', 'Жұмыс істейді', 'Active'))
const pct = (n: number) => `${String(n).replace('.', L(',', ',', '.'))} %`

/** /admin/producers */
export function Producers() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate(), income = seesIncome()
  const q = get('q').trim().toLowerCase(), name = (f: Producer): string => SM.nm(f.name), items = (f: Producer) => productsOf('factory', f.id).length
  const rows = producers().filter(f => (!get('status') || !!f.off === (get('status') === 'off'))
    && (!q || [name(f), SM.nm(f.legal), f.bin, SM.nm(f.manager), ...brands().filter(b => b.dist === f.id).map(b => b.name)].some((t: string) => t.toLowerCase().includes(q)) || (/^\d{3,}$/.test(q) && digits(f.phone).includes(q))))
  const columns: Column<Producer>[] = [
    { id: 'name', title: L('Производитель', 'Өндіруші', 'Producer'), sort: name, cell: f => <><Link to={`/admin/producers/${f.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(f)}</Link><span className="block text-[13px] text-muted">{SM.nm(f.city)}</span></> },
    { id: 'contact', title: L('Контакт', 'Байланыс', 'Contact'), cell: f => <>{SM.nm(f.manager)}<span className="block whitespace-nowrap text-[13px] tabular-nums text-muted">{f.phone}</span></> },
    { id: 'products', title: L('Товары', 'Тауарлар', 'Products'), sort: items, cell: f => (items(f) ? <Link to={`/admin/products?producer=${f.id}`} onClick={e => e.stopPropagation()} className="text-brand hover:underline">{items(f)}</Link> : <span className="text-muted">0</span>) },
    ...(income ? [{ id: 'cb', title: L('Кешбек для Sauda', 'Sauda кешбегі', 'Cashback to Sauda'), sort: rateNow, cell: (f: Producer) => <>{pct(rateNow(f))}{exNow(f).length > 0 && <span className="block text-[13px] text-muted">{L('исключения', 'ерекшелік', 'exceptions')}: {exNow(f).length}</span>}{exKey(exNext(f)) !== exKey(exNow(f)) && <span className="block text-[13px] text-muted">{L('с', '', 'from')} {SM.date(tomorrow())}: {L('исключения', 'ерекшелік', 'exceptions')} {exNext(f).length}</span>}{rateNext(f) !== rateNow(f) && <span className="block text-[13px] text-muted">{L('с', '', 'from')} {SM.date(tomorrow())}: {pct(rateNext(f))}</span>}</> }] : []),
    { id: 'cutoff', title: L('Заказ до', 'Тапсырыс уақыты', 'Order by'), sort: f => f.cutoff, cell: f => f.cutoff },
    { id: 'sum', title: L('Закупки за месяц', 'Айлық сатып алу', 'Bought this month'), right: true, sort: f => boughtThisMonth(f.id), cell: f => SM.money(boughtThisMonth(f.id)) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: f => Number(!!f.off), cell: f => <span className={`font-medium ${f.off ? 'text-muted' : 'text-[#16803C]'}`}>{stateText(f.off)}</span> },
  ]
  const cols: Cols<Producer> = [[L('Производитель', 'Өндіруші', 'Producer'), name], [L('Юрлицо', 'Заңды тұлға', 'Legal entity'), f => SM.nm(f.legal)], [L('БИН', 'БСН', 'BIN'), f => f.bin], [L('Город', 'Қала', 'City'), f => SM.nm(f.city)], [L('Адрес склада', 'Қойма мекенжайы', 'Warehouse address'), f => SM.nm(f.plant)],
    [L('Контактное лицо', 'Байланыс тұлғасы', 'Contact person'), f => SM.nm(f.manager)], [L('Телефон', 'Телефон', 'Phone'), f => f.phone], [L('Товары', 'Тауарлар', 'Products'), items], ...(income ? ([[L('Кешбек для Sauda, %', 'Sauda кешбегі, %', 'Cashback to Sauda, %'), rateNow], [L('Исключения', 'Ерекшеліктер', 'Exceptions'), f => exNow(f).map(x => `${exName(x)}: ${pct(x.cb)}`).join(', ')]] as Cols<Producer>) : []),
    [L('Заказ до', 'Тапсырыс уақыты', 'Order by'), f => f.cutoff], [L('Закупки за месяц, ₸', 'Айлық сатып алу, ₸', 'Bought this month, ₸'), f => boughtThisMonth(f.id)], [L('Статус', 'Күйі', 'Status'), f => stateText(f.off)]]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Производители', 'Өндірушілер', 'Producers')} actions={<>
        <ExcelList name={L('Производители', 'Өндірушілер', 'Producers')} rows={rows} columns={columns} cols={cols} />
        {can('producers', 'create') && <Btn look="primary" onClick={() => nav('/admin/producers/new')}>{L('Добавить производителя', 'Өндіруші қосу', 'Add a producer')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название, бренд, БИН', 'Атауы, бренд, БСН', 'Name, brand, BIN')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', stateText()], ['off', stateText(true)]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={f => f.id} to={f => `/admin/producers/${f.id}`} empty={L('Производителей не найдено', 'Өндіруші табылмады', 'No producers found')} />
    </div>
  )
}

/** /admin/producers/new and /admin/producers/:id */
export function ProducerPage() {
  const { id } = useParams()
  return id && !producers().some(f => f.id === id) ? <Navigate to="/admin/producers" replace /> : <ProducerForm key={id ?? 'new'} id={id} />
}

const TEXTS = ['name', 'legal', 'city', 'plant', 'manager'] as const
function ProducerForm({ id }: { id?: string }) {
  const SM = useSM()
  const back = useBack('/admin/producers'), nav = useNavigate()
  const c = producers().find(f => f.id === id), edit = can('producers', id ? 'edit' : 'create')
  const [f, setF] = useState(() => ({ name: SM.nm(c?.name ?? ''), legal: SM.nm(c?.legal ?? ''), city: SM.nm(c?.city ?? ''), plant: SM.nm(c?.plant ?? ''), manager: SM.nm(c?.manager ?? ''), bin: c?.bin ?? '', phone: c?.phone ?? '', cb: c ? String(rateNext(c)).replace('.', ',') : '', cutoff: c?.cutoff ?? '17:00', contract: c?.contract ?? '', contractDate: c?.contractDate ?? '', off: !!c?.off }) as Record<typeof TEXTS[number] | 'bin' | 'phone' | 'cb' | 'cutoff' | 'contract' | 'contractDate', string> & { off: boolean })
  const [tried, setTried] = useState(false)
  const [ex, setEx] = useState<ExRow[]>(() => (c ? exNext(c) : []).map(x => ({ k: x.k, id: x.id, cb: String(x.cb).replace('.', ',') })))
  const exBad = ex.some(x => !x.id || !x.cb || toNum(x.cb) > 50)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const need = (v: string) => (v.trim().length < 2 ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : ''), others = producers().filter(x => x.id !== id)
  const err: Partial<Record<keyof typeof f, string>> = {
    name: need(f.name) || (others.some(x => same(x.name, f.name)) ? L('Такой производитель уже есть', 'Мұндай өндіруші бар', 'This producer already exists') : ''), legal: need(f.legal), city: need(f.city), plant: need(f.plant), manager: need(f.manager),
    bin: f.bin.length < 12 ? L('Нужно 12 цифр', '12 сан керек', '12 digits needed') : others.some(x => x.bin === f.bin) ? L('Этот БИН уже у другого производителя', 'Бұл БСН басқа өндірушіде бар', 'Another producer has this BIN') : '',
    phone: digits(f.phone).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : '',
    cb: !f.cb ? L('Укажите процент, можно 0', 'Пайызды көрсетіңіз, 0 болады', 'Enter a percent, 0 is fine') : toNum(f.cb) > 50 ? L('Не больше 50 %', '50 %-дан аспауы керек', 'Up to 50%') : '',
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean) || exBad) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    // a name that wasn't edited keeps its original spelling
    const text = Object.fromEntries(TEXTS.map(k => [k, c && f[k].trim() === SM.nm(c[k]) ? c[k] : f[k].trim()])) as Record<typeof TEXTS[number], string>
    const now = saveProducer({ id, ...text, bin: f.bin, phone: f.phone, cb: toNum(f.cb), ex: toEx(ex), cutoff: f.cutoff, contract: f.contract.trim() || undefined, contractDate: f.contractDate || undefined, off: f.off })
    savedToast()
    if (!id) nav(`/admin/producers/${now}`, { replace: true })
  }
  const field = (k: Exclude<keyof typeof f, 'off'>, label: string, clean: (v: string) => string = v => v, more = {}) => edit
    ? <div key={k}><TextField label={label} value={f[k]} onChange={v => put({ [k]: clean(v) })} {...more} /><Problem>{tried && err[k]}</Problem></div>
    : <Info key={k} k={label}>{f[k]}</Info>
  const col = edit ? 'flex flex-col gap-2.5 pt-1' : '', items = c ? productsOf('factory', c.id).length : 0, mine = brands().filter(b => b.dist === id)
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={c ? SM.nm(c.name) : L('Новый производитель', 'Жаңа өндіруші', 'New producer')} aside={c && <span className={`text-[15px] font-semibold ${c.off ? 'text-muted' : 'text-[#16803C]'}`}>{stateText(c.off)}</span>}
        actions={<>
          {c && can('producers', 'delete') && !producerUsed(c.id) && <Btn className="text-[#D92D20]" onClick={() => { nav('/admin/producers', { replace: true }); deleteProducer(c.id); toast(L('Производитель удалён', 'Өндіруші жойылды', 'Producer deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          {edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      <div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Данные', 'Деректер', 'Details')}><div className={col}>
            {field('name', L('Название', 'Атауы', 'Name'), undefined, { autoFocus: !id })}
            {field('legal', L('Юрлицо', 'Заңды тұлға', 'Legal entity'))}
            {field('bin', L('БИН', 'БСН', 'BIN'), v => v.replace(/\D/g, '').slice(0, 12))}
            {field('city', L('Город', 'Қала', 'City'))}
            {field('plant', L('Адрес склада', 'Қойма мекенжайы', 'Warehouse address'))}
          </div></Card>
          <Card title={L('Контакт', 'Байланыс', 'Contact')}><div className={col}>
            {field('manager', L('Контактное лицо', 'Байланыс тұлғасы', 'Contact person'))}
            {field('phone', L('Телефон', 'Телефон', 'Phone'), phoneInput, { placeholder: '+7 700 000 00 00' })}
          </div></Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card title={L('Условия', 'Шарттар', 'Terms')}><div className={col}>
            {seesIncome() && <>{field('cb', L('Кешбек для Sauda, %', 'Sauda үшін кешбек, %', 'Cashback to Sauda, %'), decimal)}
              <p className="px-1 text-[13px] text-muted">{L('Доход Sauda с проданных товаров завода. Клиенты его не видят.', 'Зауыттың сатылған тауарынан Sauda табысы. Клиенттер оны көрмейді.', 'Sauda’s income from the factory’s goods sold. Clients don’t see it.')}</p>
              <RateExceptions f={c} rows={ex} edit={edit} tried={tried} onChange={setEx} />
              {edit && c && <p className="px-1 text-[13px] text-muted">{L('Сейчас', 'Қазір', 'Now')} {pct(rateNow(c))}. {L('Новый процент начнёт действовать завтра, прошлые заказы не изменятся.', 'Жаңа пайыз ертең күшіне енеді, өткен тапсырыстар өзгермейді.', 'A new percent starts tomorrow; past orders stay as they are.')}</p>}</>}
            {edit ? <TimeField label={L('Принимает заказ до', 'Тапсырысты қабылдау уақыты', 'Takes orders until')} value={f.cutoff} onChange={cutoff => put({ cutoff })} /> : <Info k={L('Принимает заказ до', 'Тапсырысты қабылдау уақыты', 'Takes orders until')}>{f.cutoff}</Info>}
            {field('contract', L('Номер договора', 'Шарт нөмірі', 'Contract number'))}
            {edit ? <DateField label={L('Дата договора', 'Шарт күні', 'Contract date')} value={f.contractDate} onChange={contractDate => put({ contractDate })} /> : <Info k={L('Дата договора', 'Шарт күні', 'Contract date')}>{f.contractDate && SM.date(f.contractDate, true)}</Info>}
          </div></Card>
          {edit && <Card title={L('Статус', 'Күйі', 'Status')}>
            <RadioList label={L('Статус', 'Күйі', 'Status')} value={f.off ? 'off' : 'on'} onPick={v => put({ off: v === 'off' })} items={[{ id: 'on', title: stateText() }, { id: 'off', title: stateText(true), sub: L('Его товары скрыты у клиентов. Уже сделанные заказы выполняются', 'Тауарлары клиенттерден жасырылады. Берілген тапсырыстар орындалады', 'Its products are hidden from clients. Orders already placed go on') }]} />
          </Card>}
          {c && <Card title={L('Каталог', 'Каталог', 'Catalogue')}>
            <Info k={L('Бренды', 'Брендтер', 'Brands')}>{mine.map(b => b.name).join(', ')}</Info>
            <Info k={L('Товары', 'Тауарлар', 'Products')}>{items > 0 && <Link to={`/admin/products?producer=${c.id}`} className="text-brand hover:underline">{items}</Link>}</Info>
            <Info k={L('Закупки за месяц', 'Айлық сатып алу', 'Bought this month')}>{SM.money(boughtThisMonth(c.id))}</Info>
          </Card>}
        </div>
      </div>
    </div>
  )
}
