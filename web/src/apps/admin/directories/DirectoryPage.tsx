import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirItem, dirList, moveDirItem, type DirItem, type DirKey } from '../../../sm/directories'
import { openWhs, whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { can } from '../access'
import { same } from '../catalog/catalogData'
import { NameFields, Problem } from '../catalog/SkuFields'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead, ReadOnly, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { DIRS, dropOption, hintOf, isLocked, lastOn, saveOption, usedIn, whOfDistrict } from './dirData'

const state = (off?: boolean) => (off ? L('Выключен', 'Өшірілген', 'Off') : L('Активен', 'Белсенді', 'Active'))
/** Whether an attribute's value is a text or an amount with a unit. */
const kinds = (): [string, string][] => [['', L('Текст', 'Мәтін', 'Text')], ['vol', L('Объём: л, мл', 'Көлем: л, мл', 'Volume: L, ml')], ['weight', L('Вес: кг, г', 'Салмақ: кг, г', 'Weight: kg, g')], ['count', L('Количество: шт', 'Саны: дана', 'Count: pcs')]]

/** /admin/directories/:key — options in the order the apps show them. */
export function DirectoryPage() {
  const { key } = useParams(), d = DIRS.find(x => x.key === key)
  return d ? <List key={d.key} d={d} /> : <Navigate to="/admin/directories" replace />
}

function List({ d }: { d: (typeof DIRS)[number] }) {
  const SM = useSM(), back = useBack('/admin/directories'), { get, set } = useQuery(), [open, setOpen] = useState<DirItem | 'new' | null>(null)
  const { key } = d, all = dirList(key), used = usedIn(key), q = get('q').trim().toLowerCase(), area = key === 'districts'
  const rows = all.filter(x => (!q || Object.values(x.n).some(t => t.toLowerCase().includes(q))) && (!get('status') || !!x.off === (get('status') === 'off')))
  const edit = can('directories', 'edit'), whole = rows.length === all.length && !get('sort'), arrow = 'grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink disabled:opacity-30'
  const step = (x: DirItem, by: 1 | -1) => { moveDirItem(key, x.id, by); savedToast() }
  const name = (x: DirItem): string => SM.tx(x.n), wh = (x: DirItem) => whName(whOfDistrict(x.id)), kind = (x: DirItem) => kinds().find(k => k[0] === (x.measure ?? ''))![1]
  const columns: Column<DirItem>[] = [
    { id: 'name', title: L('Название', 'Атауы', 'Name'), sort: name, cell: x => <><b className="font-semibold">{name(x)}</b>{x.d && <span className="block text-[13px] text-muted">{SM.tx(x.d)}</span>}</> },
    ...(area ? [{ id: 'wh', title: L('Склад', 'Қойма', 'Warehouse'), sort: wh, cell: wh }] : []),
    ...(key === 'attrs' ? [{ id: 'kind', title: L('Значение', 'Мәні', 'Value'), sort: kind, cell: kind }] : []),
    { id: 'used', title: d.of(), sort: x => used(x.id), cell: x => used(x.id) || <span className="text-muted">0</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: x => Number(!!x.off), cell: x => <span className={`font-medium ${x.off ? 'text-muted' : 'text-[#16803C]'}`}>{state(x.off)}</span> },
    ...(whole && edit ? [{ id: 'order', title: L('Порядок', 'Реті', 'Order'), right: true, cell: (x: DirItem) => (
      <span className="inline-flex" onClick={e => e.stopPropagation()}>
        <button type="button" className={arrow} disabled={all[0].id === x.id} onClick={() => step(x, -1)} aria-label={`${L('Выше', 'Жоғары', 'Up')}: ${name(x)}`}><Icon name="chev-u" size={17} /></button>
        <button type="button" className={arrow} disabled={all.at(-1)!.id === x.id} onClick={() => step(x, 1)} aria-label={`${L('Ниже', 'Төмен', 'Down')}: ${name(x)}`}><Icon name="chev-d" size={17} /></button>
      </span>) }] : []),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={d.t()} sub={d.where()} actions={<>
        <ExcelList name={d.t()} rows={rows} columns={columns} cols={[[L('Название', 'Атауы', 'Name'), x => x.n.ru], [L('Название (каз.)', 'Атауы (қаз.)', 'Name (Kazakh)'), x => x.n.kk], [L('Название (англ.)', 'Атауы (ағыл.)', 'Name (English)'), x => x.n.en],
          ...(area ? [[L('Склад', 'Қойма', 'Warehouse'), wh] as [string, (x: DirItem) => string]] : []), ...(key === 'attrs' ? [[L('Значение', 'Мәні', 'Value'), kind] as [string, (x: DirItem) => string]] : []), [d.of(), x => used(x.id)], [L('Статус', 'Күйі', 'Status'), x => state(x.off)]]} />
        {can('directories', 'create') && <Btn look="primary" onClick={() => setOpen('new')}>{L('Добавить', 'Қосу', 'Add')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название', 'Атауы', 'Name')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', state()], ['off', state(true)]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={x => x.id} onRow={edit || can('directories', 'delete') ? setOpen : undefined} empty={L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found')} />
      {open && <OptionDialog dir={key} x={open === 'new' ? undefined : dirItem(key, open.id)} used={open === 'new' ? 0 : used(open.id)} onClose={() => setOpen(null)} />}
    </div>
  )
}

function OptionDialog({ dir, x, used, onClose }: { dir: DirKey; x?: DirItem; used: number; onClose: () => void }) {
  const SM = useSM(), blank = { ru: '', kk: '', en: '' }
  const [n, setN] = useState(x?.n ?? blank), [d, setD] = useState(x?.d ?? blank), [measure, setMeasure] = useState(x?.measure ?? ''), [wh, setWh] = useState(whOfDistrict(x?.id)), [off, setOff] = useState(!!x?.off), [tried, setTried] = useState(false)
  const area = dir === 'districts', locked = isLocked(dir, x?.id), last = !!x && lastOn(dir, x.id), hint = hintOf(dir, x?.id)
  const full = (t: typeof n) => ({ ru: t.ru.trim(), kk: t.kk.trim() || t.ru.trim(), en: t.en.trim() || t.ru.trim() })
  const err = {
    n: !n.ru.trim() ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : dirList(dir).some(o => o.id !== x?.id && same(o.n.ru, n.ru)) ? L('Такое значение уже есть', 'Мұндай мән бар', 'This option already exists') : '',
    wh: area && !wh ? L('Выберите склад', 'Қойманы таңдаңыз', 'Choose a warehouse') : '',
  }
  const edit = can('directories', x ? 'edit' : 'create')
  const save = () => {
    setTried(true)
    if (err.n || err.wh) return
    saveOption(dir, { ...x, n: full(n), d: dir === 'trainSteps' && d.ru.trim() ? full(d) : undefined, measure: measure || undefined, off: off || undefined }, wh)
    savedToast(); onClose()
  }
  const drop = () => { dropOption(dir, x!.id); savedToast(); onClose() }
  return (
    <Dialog title={x ? SM.tx(x.n) : L('Новое значение', 'Жаңа мән', 'New option')} onClose={onClose} footer={<>
      {x && can('directories', 'delete') && !used && !locked && !last && <Btn onClick={drop} className="mr-auto text-[#D92D20]">{L('Удалить', 'Жою', 'Delete')}</Btn>}
      <Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn>{edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
    </>}>
      <ReadOnly on={!edit}><div className="flex flex-col gap-2.5">
        <NameFields autoFocus={!x} label={L('Название', 'Атауы', 'Name')} value={n} onChange={setN} error={tried ? err.n : ''} />
        {dir === 'trainSteps' && <NameFields label={L('Подсказка', 'Кеңес', 'Hint')} value={d} onChange={setD} />}
        {dir === 'attrs' && !x && <SelectField label={L('Значение', 'Мәні', 'Value')} value={measure} options={kinds()} onPick={setMeasure} />}
        {area && <div><SelectField label={L('Склад', 'Қойма', 'Warehouse')} value={wh} options={openWhs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={setWh} bad={tried && !!err.wh} /><Problem>{tried && err.wh}</Problem></div>}
        {hint && <p className="px-1 text-[13px] text-muted">{hint}</p>}
        {x && !locked && (!last || off) && <>
          <Switch label={state()} on={!off} onChange={v => setOff(!v)} />
          {off && <p className="px-1 text-[13px] text-muted">{L('Выбрать его больше нельзя, в старых записях он останется.', 'Оны енді таңдауға болмайды, ескі жазбаларда қалады.', 'It can’t be chosen any more; old records keep it.')}</p>}
        </>}
      </div></ReadOnly>
    </Dialog>
  )
}
