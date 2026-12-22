import { useState, type ClipboardEvent, type Dispatch, type SetStateAction, type KeyboardEvent } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { NumInput } from '../../../ui/NumInput'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { Btn } from '../ui/Page'
import { Tick } from '../ui/PickList'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { autoName, axisName, clean, fill, join, joinable, nameOf, pasteColumn, rowTitle, setOut, sizeAxis, split, usedAxes, valT, type Done, type Errors, type Form, type Row, type RowField } from './cardForm'
import { PhotoInput, Photos } from './Photos'
import { fieldName, measureOptions, NameFields, Problem, SkuFields } from './SkuFields'

type Col = 'barcode' | 'price' | 'per' | 'kg' | 'stock'
const input = 'h-9 w-full rounded-lg border bg-white px-2 text-[14px] tabular-nums outline-none focus:border-brand'
const colName = (c: Col): string => ({
  barcode: L('Штрихкод штуки', 'Дананың штрихкоды', 'Barcode of a piece'), price: L('Цена, ₸', 'Бағасы, ₸', 'Price, ₸'), per: L('Штук в уп.', 'Қаптамада', 'Per pack'),
  kg: L('Вес уп., кг', 'Салмағы, кг', 'Weight, kg'), stock: L('Остаток у завода', 'Зауыттағы қалдық', 'At the factory'),
})[c]
const variants = (n: number) => L(`${n} ${n % 10 === 1 && n % 100 !== 11 ? 'вариант' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'варианта' : 'вариантов'}`, `${n} нұсқа`, `${n} variant${n === 1 ? '' : 's'}`)
export { variants as variantsN }

/** Every variation in one table. Enter goes to the next row, so barcodes can be scanned one after another; a column copied from Excel can be pasted into any field. */
export function Variants({ f, setF, apply, err }: { f: Form; setF: Dispatch<SetStateAction<Form>>; apply: (d: Done) => boolean; err: Errors['rows'] }) {
  const [open, setOpen] = useState('')
  const live = f.rows.filter(r => !r.out), own = !sizeAxis(f), cur = live.find(r => r.key === open)
  // photos are saved with a delay, so every change is applied to the newest form
  const put = (key: string, p: Partial<Row> | ((r: Row) => Partial<Row>)) => setF(o => ({ ...o, rows: o.rows.map(r => (r.key === key ? { ...r, ...(typeof p === 'function' ? p(r) : p) } : r)) }))
  const cell = (r: Row, k: number, c: Col) => {
    const props = {
      'data-cell': `${c}-${k}`, 'aria-label': `${colName(c)}: ${rowTitle(f, r)}`, 'aria-invalid': !!err[r.key]?.[c as RowField], className: `${input} ${err[r.key]?.[c as RowField] ? 'border-[#D92D20]' : 'border-line'}`,
      onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); document.querySelector<HTMLInputElement>(`[data-cell="${c}-${k + 1}"]`)?.focus() } },
      onPaste: (e: ClipboardEvent) => {
        const text = e.clipboardData.getData('text')
        if (!text.trim().includes('\n')) return
        e.preventDefault()
        const [next, n] = pasteColumn(f, r.key, c, text)
        setF(next); toast(`${L('Вставлено строк', 'Қойылған жолдар', 'Rows pasted')}: ${n}`)
      },
    }
    return c === 'barcode' || c === 'kg'
      ? <input inputMode="decimal" value={r[c]} onChange={e => put(r.key, { [c]: clean(c, e.target.value) })} {...props} />
      : <NumInput value={r[c]} onChange={v => put(r.key, { [c]: v })} {...props} />
  }
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <h2 className="flex-1 text-[16px] font-bold tracking-[-0.2px]">{variants(live.length)}</h2>
      </div>
      {live.length > 1 && <Bulk f={f} setF={setF} />}
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-line text-[13px] text-muted [&>th]:whitespace-nowrap [&>th]:py-2 [&>th]:pr-2 [&>th]:font-normal">
              <th className="w-[52px]" /><th>{L('Вариант', 'Нұсқа', 'Variant')}</th><th className="w-[148px]">{colName('barcode')}</th><th className="w-[96px]">{colName('price')}</th><th className="w-[80px]">{colName('per')}</th>
              {own && <th className="w-[148px]">{L('В одной штуке', 'Бір данада', 'In one piece')}</th>}
              <th className="w-[84px]">{colName('kg')}</th><th className="w-[96px]">{colName('stock')}</th><th className="w-[52px]">{L('В продаже', 'Сатылымда', 'On sale')}</th><th className="w-9" />
            </tr>
          </thead>
          <tbody>
            {live.map((r, k) => {
              const src = SM.photo(r.photos[0] ?? f.photos[0]), t = rowTitle(f, r), e = Object.entries(err[r.key] ?? {}) as [RowField, string][]
              return (
                <tr key={r.key} className={`border-b border-line align-top last:border-b-0 [&>td]:py-2 [&>td]:pr-2 ${r.off ? 'bg-canvas/50' : ''}`}>
                  <td>
                    {src && <span className="relative block size-10 overflow-hidden rounded-lg bg-[#F6F7F9]"><img src={src} alt="" className="absolute inset-0.5 size-9 object-contain mix-blend-multiply" /></span>}
                  </td>
                  <td>
                    <button type="button" onClick={() => setOpen(r.key)} className="text-left font-semibold hover:text-brand">{t}</button>
                    <span className="block text-[13px] text-muted">{SM.tx(nameOf(f, r))}</span>
                    {e.map(([c, m]) => <span key={c} role="alert" className="block text-[13px] text-[#D92D20]">{fieldName(c)}: {m.charAt(0).toLowerCase() + m.slice(1)}</span>)}
                  </td>
                  <td>{cell(r, k, 'barcode')}</td><td>{cell(r, k, 'price')}</td><td>{cell(r, k, 'per')}</td>
                  {own && <td><div className="flex gap-1 [&_button]:h-9 [&_button]:px-2"><input inputMode="decimal" aria-label={`${fieldName('size')}: ${t}`} value={r.size} onChange={x => put(r.key, { size: clean('size', x.target.value) })} className={`${input} w-[60px] border-line`} /><div className="w-[84px]"><SelectField label="" value={r.sizeU} options={measureOptions()} onPick={v => put(r.key, { sizeU: v })} /></div></div></td>}
                  <td>{cell(r, k, 'kg')}</td><td>{cell(r, k, 'stock')}</td>
                  <td><Switch bare label={`${L('В продаже', 'Сатылымда', 'On sale')}: ${t}`} on={!r.off} onChange={on => put(r.key, { off: !on })} /></td>
                  <td className="!pr-0"><button type="button" onClick={() => setOpen(r.key)} aria-label={`${L('Все поля', 'Барлық өрістер', 'All fields')}: ${t}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink"><Icon name="edit" size={17} /></button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {cur && <VariantDialog f={f} r={cur} err={err[cur.key]} put={p => put(cur.key, p)} onClose={() => setOpen('')} apply={apply} />}
    </div>
  )
}

/** «All variants», «Flavour: Zero»… — which rows to fill in. */
const scopes = (f: Form): [string, string][] => [['', L('Все варианты', 'Барлық нұсқа', 'All variants')], ...usedAxes(f).filter(a => a.vals.length > 1).flatMap(a => a.vals.map((x): [string, string] => [`${a.id}:${x.id}`, `${axisName(a.id)}: ${SM.tx(valT(x))}`]))]

/** Which combinations are really made: a click takes one out or brings it back. */
export function Combos({ f, apply }: { f: Form; apply: (d: Done) => boolean }) {
  const [joining, setJoining] = useState(false)
  const more = joinable(f), live = f.rows.filter(r => !r.out).length
  return (
    <div>
      <div className="mb-1 flex items-center gap-3">
        <h2 className="flex-1 text-[16px] font-bold tracking-[-0.2px]">{variants(live)}</h2>
        {more.length > 0 && <Btn onClick={() => setJoining(true)}>{L('Присоединить товар', 'Тауарды қосу', 'Join a product')}</Btn>}
      </div>
      <p className="mb-3 text-[14px] text-muted">{L('Снимите отметку с тех, что не выпускаются.', 'Шығарылмайтындарының белгісін алыңыз.', 'Untick the ones that aren’t made.')}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2">
        {f.rows.map(r => (
          <button key={r.key} type="button" role="checkbox" aria-checked={!r.out} onClick={() => apply(setOut(f, r.key, !r.out))} className={`flex min-h-11 items-center gap-2.5 rounded-[10px] border px-3 py-2 text-left text-[14px] ${r.out ? 'border-line text-muted hover:border-[#C4C6CC]' : 'border-brand font-medium'}`}>
            <Tick on={!r.out} />{rowTitle(f, r)}
          </button>
        ))}
      </div>
      {joining && <JoinDialog f={f} list={more} apply={apply} onClose={() => setJoining(false)} />}
    </div>
  )
}

/** Shared photos and the photos of every variation. */
export function VariantPhotos({ f, setF }: { f: Form; setF: Dispatch<SetStateAction<Form>> }) {
  const [scope, setScope] = useState('')
  const options = scopes(f), at = options.some(o => o[0] === scope) ? scope : '', live = f.rows.filter(r => !r.out)
  return (
    <div>
      {options.length > 1 && (
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-canvas p-3">
          <span className="text-[13px] font-medium">{L('Заполнить сразу', 'Бірден толтыру', 'Fill in at once')}</span>
          <div className="w-[230px] [&_button]:h-9"><SelectField label="" value={at} options={options} onPick={setScope} /></div>
          <PhotoInput label={L('Фото для этих вариантов', 'Осы нұсқалардың фотосы', 'Photos for these variants')} onPick={photos => { setF(o => fill(o, at, { photos })[0]); toast(`${L('Заполнено', 'Толтырылды', 'Filled in')}: ${variants(fill(f, at, {})[1])}`) }} className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[14px] hover:border-brand hover:text-brand"><Icon name="camera" size={16} />{L('Выбрать фото', 'Фото таңдау', 'Choose photos')}</PhotoInput>
        </div>
      )}
      {live.map(r => (
        <div key={r.key} className="grid grid-cols-[220px_minmax(0,1fr)] gap-4 border-b border-line py-3 last:border-b-0">
          <div className="text-[14px]"><b className="font-semibold">{rowTitle(f, r)}</b><span className="block text-[13px] text-muted">{r.barcode}</span>
            {!r.photos.length && f.photos.length > 0 && <span className="mt-1 block text-[13px] text-muted">{L('Пока показываются общие фото', 'Әзірге ортақ фото көрсетіледі', 'The shared photos are shown for now')}</span>}</div>
          <Photos photos={r.photos} onChange={(add, next) => setF(o => ({ ...o, rows: o.rows.map(x => (x.key === r.key ? { ...x, photos: [...(next ?? x.photos), ...add] } : x)) }))} />
        </div>
      ))}
    </div>
  )
}

/** «0,5 л: price 3 960, 12 in a pack» for all rows of one value at once. */
function Bulk({ f, setF }: { f: Form; setF: Dispatch<SetStateAction<Form>> }) {
  const [scope, setScope] = useState(''), [v, setV] = useState({ price: '', per: '', kg: '', stock: '' })
  const options = scopes(f)
  const at = options.some(o => o[0] === scope) ? scope : '', any = Object.values(v).some(Boolean)
  const go = () => {
    const [next, n] = fill(f, at, Object.fromEntries(Object.entries(v).filter(x => x[1])))
    setF(next); setV({ price: '', per: '', kg: '', stock: '' })
    toast(`${L('Заполнено', 'Толтырылды', 'Filled in')}: ${variants(n)}`)
  }
  const box = `${input} border-line`, enter = (e: KeyboardEvent) => { if (e.key === 'Enter' && any) go() }
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-canvas p-3">
      <span className="text-[13px] font-medium">{L('Заполнить сразу', 'Бірден толтыру', 'Fill in at once')}</span>
      <div className="w-[230px] [&_button]:h-9"><SelectField label="" value={at} options={options} onPick={setScope} /></div>
      {(['price', 'per', 'kg', 'stock'] as const).map(c => (
        <div key={c} className={c === 'stock' ? 'w-[136px]' : 'w-[92px]'}>
          {c === 'kg' ? <input inputMode="decimal" aria-label={colName(c)} placeholder={colName(c)} value={v[c]} onChange={e => setV({ ...v, [c]: clean(c, e.target.value) })} onKeyDown={enter} className={box} />
            : <NumInput aria-label={colName(c)} placeholder={colName(c)} value={v[c]} onChange={x => setV({ ...v, [c]: x })} onKeyDown={enter} className={box} />}
        </div>
      ))}
      <Btn look="primary" disabled={!any} onClick={go} className="!h-9">{L('Применить', 'Қолдану', 'Apply')}</Btn>
    </div>
  )
}

function VariantDialog({ f, r, err, put, onClose, apply }: { f: Form; r: Row; err?: Partial<Record<RowField, string>>; put: (p: Partial<Row> | ((r: Row) => Partial<Row>)) => void; onClose: () => void; apply: (d: Done) => boolean }) {
  const auto = autoName(f, r), act = (d: Done) => { if (apply(d)) onClose() }
  return (
    <Dialog wide title={rowTitle(f, r)} onClose={onClose} footer={<>
      {r.pid && <Btn onClick={() => act(split(f, r.key))}>{L('Сделать отдельным товаром', 'Бөлек тауар ету', 'Make it a separate product')}</Btn>}
      <Btn onClick={() => act(setOut(f, r.key, true))} className="mr-auto text-[#D92D20]">{L('Не выпускается', 'Шығарылмайды', 'Not made')}</Btn>
      <Btn look="primary" onClick={onClose}>{L('Готово', 'Дайын', 'Done')}</Btn>
    </>}>
      <div className="flex flex-col gap-5">
        <SkuFields f={f} r={r} put={put} err={err} />
        <div>
          <div className="mb-2 flex items-baseline gap-3 text-[14px]"><h4 className="font-semibold">{L('Название', 'Атауы', 'Name')}</h4>
            <button type="button" onClick={() => put({ name: r.name ? null : { ...auto } })} className="text-[13px] font-medium text-brand hover:underline">{r.name ? L('Собирать автоматически', 'Автоматты құрастыру', 'Build automatically') : L('Изменить', 'Өзгерту', 'Change')}</button></div>
          {r.name ? <div className="flex flex-col gap-2.5"><NameFields label={L('Название', 'Атауы', 'Name')} value={r.name} onChange={name => put({ name })} error={err?.name} /></div> : <p className="text-[14px]">{SM.tx(auto)}</p>}
        </div>
      </div>
    </Dialog>
  )
}

/** A product that was created separately (or came from Excel) becomes a variation of this card. Its stock, orders and barcode stay. */
function JoinDialog({ f, list, apply, onClose }: { f: Form; list: any[]; apply: (d: Done) => boolean; onClose: () => void }) {
  const [pid, setPid] = useState(''), [vals, setVals] = useState<Record<string, string>>({}), axes = usedAxes(f)
  const full = !!pid && axes.every(a => vals[a.id]), at = full && f.rows.find(r => axes.every(a => r.vals[a.id] === vals[a.id]))
  return (
    <Dialog title={L('Присоединить товар', 'Тауарды қосу', 'Join a product')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!full || !!(at && at.pid)} onClick={() => { if (apply(join(f, pid, vals))) onClose() }}>{L('Присоединить', 'Қосу', 'Join')}</Btn></>}>
      <div className="flex flex-col gap-2.5">
        <SelectField label={L('Товар', 'Тауар', 'Product')} value={pid} options={list.map((p): [string, string] => [p.id, SM.pname(p)])} onPick={setPid} />
        {pid && <div className="flex items-center gap-3 text-[13px] text-muted"><ProductThumb p={SM.prod(pid)} />{SM.prod(pid).barcode}</div>}
        {axes.map(a => <SelectField key={a.id} label={axisName(a.id)} value={vals[a.id] ?? ''} options={a.vals.map((v): [string, string] => [v.id, SM.tx(valT(v))])} onPick={v => setVals({ ...vals, [a.id]: v })} />)}
        <Problem>{at && at.pid && L('Такой вариант уже есть', 'Мұндай нұсқа бар', 'There is already such a variant')}</Problem>
        <p className="text-[13px] text-muted">{L('Категория, хранение и описание станут как в этой карточке.', 'Санаты, сақтау шарты мен сипаттамасы осы карточкадағыдай болады.', 'The category, storage and description will be those of this card.')}</p>
      </div>
    </Dialog>
  )
}
