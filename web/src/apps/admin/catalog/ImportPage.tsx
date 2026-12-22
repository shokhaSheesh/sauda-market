import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { toast } from '../../../ui/Toast'
import { saveExcel } from '../ui/Excel'
import { Btn, Card, PageHead, useBack } from '../ui/Page'
import { readXlsx } from '../ui/readXlsx'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { planImport, runImport, templateDoc, type Line, type LineState } from './importData'

const STATE: Record<LineState, { t: () => string; cls: string }> = {
  error: { t: () => L('С ошибкой', 'Қатесі бар', 'With errors'), cls: 'text-[#D92D20]' },
  new: { t: () => L('Новые', 'Жаңа', 'New'), cls: 'text-[#16803C]' },
  changed: { t: () => L('Изменятся', 'Өзгереді', 'Will change'), cls: 'text-brand' },
  same: { t: () => L('Без изменений', 'Өзгеріссіз', 'No changes'), cls: 'text-muted' },
}

/** /admin/products/import — nothing is written until the person sees what will change. */
export function ImportPage() {
  const SM = useSM()
  const back = useBack('/admin/products'), nav = useNavigate(), { get, set } = useQuery()
  const [file, setFile] = useState<{ name: string; cells: string[][] } | null>(null)
  const [over, setOver] = useState(false)
  const pick = useRef<HTMLInputElement>(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the texts depend on the language
  const plan = useMemo(() => (file ? planImport(file.cells) : null), [file, SM.lang])
  const lines = plan?.lines ?? [], n = (s: LineState) => lines.filter(l => l.st === s).length, ready = n('new') + n('changed'), tab = get('status') as LineState | ''
  const read = async (f?: File) => {
    if (!f) return
    try { setFile({ name: f.name, cells: await readXlsx(await f.arrayBuffer()) }); set({ status: '', sort: '' }) }
    catch { toast(L('Не удалось прочитать файл. Нужен Excel в формате .xlsx', 'Файл оқылмады. .xlsx форматындағы Excel керек', 'Couldn’t read the file. An .xlsx Excel file is needed'), 'error') }
  }
  const run = () => {
    const r = runImport(file!.cells)
    toast(`${L('Добавлено', 'Қосылды', 'Added')}: ${r.added}, ${L('изменено', 'өзгертілді', 'changed')}: ${r.changed}`)
    nav('/admin/products', { replace: true })
  }
  const columns: Column<Line>[] = [
    { id: 'n', title: L('Строка', 'Жол', 'Row'), sort: l => l.n, cell: l => <span className="tabular-nums text-muted">{l.n}</span> },
    { id: 'name', title: L('Товар', 'Тауар', 'Product'), sort: l => l.name, cell: l => <><span className="font-semibold">{l.name || '—'}</span><span className="block text-[13px] tabular-nums text-muted">{l.barcode}</span></> },
    { id: 'price', title: L('Цена', 'Бағасы', 'Price'), right: true, cell: l => (l.price ? SM.money(Number(l.price)) : '—') },
    { id: 'st', title: L('Что будет', 'Не болады', 'Result'), cell: l => <span className={STATE[l.st].cls}><span className="font-medium">{{ error: L('Не загрузится', 'Жүктелмейді', 'Won’t be loaded'), new: L('Новый товар', 'Жаңа тауар', 'New product'), changed: STATE.changed.t(), same: STATE.same.t() }[l.st]}</span>{l.notes.map(t => <span key={t} className={`block text-[13px] ${l.st === 'error' ? '' : 'text-ink'}`}>{t}</span>)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={L('Загрузка из Excel', 'Excel-ден жүктеу', 'Load from Excel')} sub={file?.name} actions={<>
        <Btn onClick={() => saveExcel(templateDoc())}><Icon name="download" size={17} />{L('Шаблон', 'Үлгі', 'Template')}</Btn>
        {plan && <Btn onClick={() => pick.current?.click()}>{L('Другой файл', 'Басқа файл', 'Another file')}</Btn>}
        {plan && !plan.problem && <Btn look="primary" disabled={!ready} onClick={run}>{L('Загрузить', 'Жүктеу', 'Load')}{ready ? ` (${ready})` : ''}</Btn>}
      </>} />
      <input ref={pick} type="file" accept=".xlsx" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; read(f) }} />
      {!plan || plan.problem ? (
        <>
          <button type="button" onClick={() => pick.current?.click()} onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]) }}
            className={`flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed bg-white py-16 text-[15px] font-semibold ${over ? 'border-brand text-brand' : 'border-line hover:border-brand hover:text-brand'}`}>
            <Icon name="upload" size={28} />{L('Выберите файл или перетащите его сюда', 'Файлды таңдаңыз немесе осында сүйреңіз', 'Choose a file or drop it here')}
            {plan && <span role="alert" className="text-[14px] font-normal text-[#D92D20]">{plan.problem}</span>}
          </button>
          <Card title={L('Как это работает', 'Бұл қалай жұмыс істейді', 'How it works')}>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[14px]">
              <li>{L('Одна строка — один штрихкод. Если он уже есть в каталоге, товар изменится, если нет — добавится.', 'Бір жол — бір штрихкод. Ол каталогта болса, тауар өзгереді, болмаса қосылады.', 'One row is one barcode. If it is already in the catalogue, the product changes; if not, it is added.')}</li>
              <li>{L('Пустая ячейка ничего не меняет.', 'Бос ұяшық ештеңені өзгертпейді.', 'An empty cell changes nothing.')}</li>
              <li>{L('Для вариантов напишите одинаковое название в столбце «Карточка» и заполните вкус, объём или вес.', 'Нұсқалар үшін «Карточка» бағанына бірдей атау жазып, дәмін, көлемін немесе салмағын толтырыңыз.', 'For variants, write the same name in the “Card” column and fill in the flavour, volume or weight.')}</li>
              <li>{L('Чтобы изменить цены, скачайте список товаров в Excel, поправьте его и загрузите сюда.', 'Бағаны өзгерту үшін тауарлар тізімін Excel-ге жүктеп, түзетіп, осында жүктеңіз.', 'To change prices, download the product list to Excel, edit it and load it here.')}</li>
            </ul>
          </Card>
        </>
      ) : (
        <>
          <Tabs value={tab} onPick={s => set({ status: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: lines.length }, ...(['error', 'new', 'changed', 'same'] as const).map(s => ({ id: s, label: STATE[s].t(), n: n(s) }))]} />
          <Table rows={lines.filter(l => !tab || l.st === tab)} columns={columns} rowKey={l => String(l.n)} empty={L('Таких строк нет', 'Мұндай жол жоқ', 'No such rows')} />
        </>
      )}
    </div>
  )
}
