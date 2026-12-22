import { useRef, useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirItem, dirOptions } from '../../../sm/directories'
import { MEASURES, measureT, parseMeasure, type Axis, type T3, type Val } from '../../../sm/catalog'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { Floating } from '../ui/Floating'
import { Btn } from '../ui/Page'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { addAxis, addVals, axisName, clean, editVal, MAX_AXES, newVal, removeAxis, removeVal, valT, type Done, type Form } from './cardForm'
import { measureOptions, NameFields } from './SkuFields'

/** Values of this parameter used in other cards, so nobody types and translates them twice. */
const known = (axis: string): T3[] => {
  const seen = new Map<string, T3>()
  for (const c of SM.D.cards) for (const a of c.axes as Axis[]) if (a.id === axis) for (const v of a.vals) if (v.t) seen.set(v.t.ru.toLowerCase(), v.t)
  return [...seen.values()]
}

/** Parameters of the card: what its variations differ by. `apply` shows the error when a change isn't possible. */
export function Axes({ f, apply }: { f: Form; apply: (d: Done) => boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {f.axes.map(a => <AxisRow key={a.id} f={f} a={a} apply={apply} />)}
      {f.axes.length < MAX_AXES && <AddAxis f={f} apply={apply} />}
    </div>
  )
}

export function AddAxis({ f, apply }: { f: Form; apply: (d: Done) => boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <div>
      <button ref={ref} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-white px-4 text-[14px] font-semibold hover:bg-canvas">
        <Icon name="plus" size={16} />{L('Добавить параметр', 'Параметр қосу', 'Add a parameter')}
      </button>
      {open && (
        <Floating anchor={ref} width={240} onClose={() => setOpen(false)}>
          <div role="listbox" className="max-h-[320px] overflow-y-auto p-1">
            {dirOptions('attrs').filter(([id]) => !f.axes.some(a => a.id === id)).map(([id, t]) => (
              <button key={id} type="button" role="option" aria-selected={false} onClick={() => { apply([addAxis(f, id), '']); setOpen(false) }} className="flex h-10 w-full items-center rounded-lg px-2.5 text-left text-[14px] hover:bg-canvas">{t}</button>
            ))}
          </div>
        </Floating>
      )}
    </div>
  )
}

function AxisRow({ f, a, apply }: { f: Form; a: Axis; apply: (d: Done) => boolean }) {
  const measure = dirItem('attrs', a.id)?.measure
  const [text, setText] = useState('')
  const [unit, setUnit] = useState(a.vals[0]?.m?.u ?? Object.keys(MEASURES).find(u => MEASURES[u].group === measure) ?? '')
  const [focus, setFocus] = useState(false)
  const [edit, setEdit] = useState<Val | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const q = text.trim().toLowerCase()
  const have = new Set(a.vals.map(v => valT(v).ru.toLowerCase())), hints = measure ? [] : known(a.id).filter(t => !have.has(t.ru.toLowerCase()) && (!q || t.ru.toLowerCase().includes(q))).slice(0, 8)
  // several values at once: «Апельсин, Лимон» or «0,5; 1; 1,5»
  const add = () => {
    const parts = text.split(measure ? /[;\n]|\s(?=\d)|,\s/ : /[,;\n]/).map(s => s.trim()).filter(Boolean)
    if (!parts.length) return
    const vals = parts.map(s => {
      if (!measure) return newVal({ t: known(a.id).find(t => t.ru.toLowerCase() === s.toLowerCase()) ?? { ru: s, kk: '', en: '' } })
      const m = parseMeasure(s, unit)
      return m && MEASURES[m.u].group === measure ? newVal({ m }) : null
    })
    if (vals.includes(null)) { apply([f, L('Введите число, например 0,5', 'Сан енгізіңіз, мысалы 0,5', 'Enter a number, for example 0.5')]); return }
    if (apply(addVals(f, a.id, vals as Val[]))) setText('')
  }
  const bare = a.vals.filter(v => v.t && (!v.t.kk || !v.t.en))
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2 text-[14px]">
        <b className="font-semibold">{axisName(a.id)}</b>
        <button type="button" onClick={() => apply(removeAxis(f, a.id))} className="text-[13px] text-muted hover:text-[#D92D20]">{L('Убрать', 'Алып тастау', 'Remove')}</button>
      </div>
      <div ref={box} className="flex flex-wrap items-center gap-2">
        {a.vals.map(v => (
          <span key={v.id} className="flex h-9 items-center rounded-[10px] bg-canvas pl-3 text-[14px]">
            <button type="button" onClick={() => setEdit(v)} className="font-medium hover:text-brand">{SM.tx(valT(v))}</button>
            <button type="button" onClick={() => apply(removeVal(f, a.id, v.id))} aria-label={`${L('Удалить', 'Жою', 'Remove')} ${SM.tx(valT(v))}`} className="grid size-9 place-items-center text-muted hover:text-[#D92D20]"><Icon name="x" size={14} /></button>
          </span>
        ))}
        <input value={text} onChange={e => setText(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); add() }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} aria-label={`${axisName(a.id)}: ${L('новое значение', 'жаңа мән', 'new value')}`}
          placeholder={measure ? '0,5; 1; 1,5' : L('Через запятую', 'Үтір арқылы', 'Separate with commas')} className="h-9 w-[190px] rounded-[10px] border border-line px-3 text-[14px] outline-none placeholder:text-[#B5B7BC] focus:border-brand" />
        {measure && <div className="w-[88px] [&_button]:h-9"><SelectField label="" value={unit} options={measureOptions(measure)} onPick={setUnit} /></div>}
        <button type="button" onMouseDown={e => e.preventDefault()} onClick={add} disabled={!text.trim()} className="h-9 px-2 text-[14px] font-medium text-brand disabled:text-[#A5A7AD]">{L('Добавить', 'Қосу', 'Add')}</button>
      </div>
      {focus && hints.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px]">
          <span className="text-muted">{L('Уже есть в каталоге:', 'Каталогта бар:', 'Already in the catalogue:')}</span>
          {hints.map(t => <button key={t.ru} type="button" onMouseDown={e => { e.preventDefault(); if (apply(addVals(f, a.id, [newVal({ t })]))) setText('') }} className="h-7 rounded-lg border border-line px-2 hover:border-brand hover:text-brand">{SM.tx(t)}</button>)}
        </div>
      )}
      {bare.length > 0 && <p className="mt-1.5 text-[13px] text-muted">{L('Нет перевода', 'Аудармасы жоқ', 'No translation')}: {bare.map((v, i) => <span key={v.id}>{i > 0 && ', '}<button type="button" onClick={() => setEdit(v)} className="text-brand hover:underline">{v.t!.ru}</button></span>)}</p>}
      {edit && <ValueDialog title={axisName(a.id)} v={edit} group={measure} onClose={() => setEdit(null)} onSave={v => { if (apply(editVal(f, a.id, v))) setEdit(null) }} />}
    </div>
  )
}

function ValueDialog({ title, v, group, onClose, onSave }: { title: string; v: Val; group?: string; onClose: () => void; onSave: (v: Val) => void }) {
  const [t, setT] = useState<T3>(v.t ?? { ru: '', kk: '', en: '' })
  const [n, setN] = useState(v.m ? measureT({ ...v.m }).ru.split(' ')[0] : ''), [u, setU] = useState(v.m?.u ?? '')
  const m = group ? parseMeasure(n, u) : null, ok = group ? !!m : !!t.ru.trim()
  return (
    <Dialog title={title} onClose={onClose} footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={() => onSave(m ? { id: v.id, m } : { id: v.id, t: { ru: t.ru.trim(), kk: t.kk.trim(), en: t.en.trim() } })}>{L('Готово', 'Дайын', 'Done')}</Btn></>}>
      <div className="flex flex-col gap-2.5">
        {group ? (
          <div className="grid grid-cols-[minmax(0,1fr)_104px] gap-2"><TextField autoFocus label={title} value={n} onChange={x => setN(clean('size', x))} /><SelectField label="" value={u} options={measureOptions(group)} onPick={setU} /></div>
        ) : <NameFields autoFocus label={L('Значение', 'Мәні', 'Value')} value={t} onChange={setT} />}
      </div>
    </Dialog>
  )
}
