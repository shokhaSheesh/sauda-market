import { useRef, useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { addDirItem, dirLabel, dirNames, dirOptions } from '../../../sm/directories'
import type { Spec, T3 } from '../../../sm/catalog'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { toast } from '../../../ui/Toast'
import { Floating } from '../ui/Floating'
import { Btn } from '../ui/Page'
import { same } from './catalogData'
import { NameFields } from './SkuFields'

export type Lang = keyof T3
/** RU / KZ / EN switch for texts written in three languages. */
export function LangTabs({ lang, onPick }: { lang: Lang; onPick: (l: Lang) => void }) {
  return (
    <span className="flex rounded-lg bg-canvas p-0.5">{(['ru', 'kk', 'en'] as const).map(l => (
      <button key={l} type="button" aria-pressed={lang === l} onClick={() => onPick(l)} className={`h-7 rounded-md px-2.5 text-[12px] font-semibold ${lang === l ? 'bg-white shadow-sm' : 'text-muted'}`}>{{ ru: 'RU', kk: 'KZ', en: 'EN' }[l]}</button>
    ))}</span>
  )
}

/** Facts about the whole product: ingredients, country… They never make variations. `taken`: parameters the variations already differ by. */
export function Specs({ list, taken, lang, onChange }: { list: Spec[]; taken: string[]; lang: Lang; onChange: (l: Spec[]) => void }) {
  const [open, setOpen] = useState(false), [name, setName] = useState<T3 | null>(null)
  const ref = useRef<HTMLButtonElement>(null)
  const add = (id: string) => { onChange([...list, { id, v: { ru: '', kk: '', en: '' } }]); setOpen(false) }
  const options = dirOptions('specs').filter(([id]) => !list.some(s => s.id === id) && !taken.includes(id))
  const exists = !!name && dirNames('specs').some(o => same(o[1], name.ru))
  return (
    <div className="flex flex-col gap-2.5">
      {list.map(s => (
        <div key={s.id} className="flex items-start gap-2">
          <label className="flex min-h-10 flex-1 items-start gap-4 rounded-[10px] border border-line bg-white px-3 py-2 text-[14px] focus-within:border-brand">
            <span className="max-w-[50%] shrink-0 leading-6 text-muted">{dirLabel('specs', s.id)}</span>
            <textarea rows={1} value={s.v[lang]} placeholder={lang === 'ru' ? '' : s.v.ru} onChange={e => onChange(list.map(x => (x.id === s.id ? { ...x, v: { ...x.v, [lang]: e.target.value } } : x)))}
              className="min-w-0 flex-1 resize-none text-right font-medium leading-6 outline-none [field-sizing:content] placeholder:font-normal placeholder:text-[#C4C6CC]" />
          </label>
          <button type="button" onClick={() => onChange(list.filter(x => x.id !== s.id))} aria-label={`${L('Удалить', 'Жою', 'Remove')}: ${dirLabel('specs', s.id)}`} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-[#D92D20]"><Icon name="x" size={16} /></button>
        </div>
      ))}
      <button ref={ref} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 items-center gap-2 self-start rounded-[10px] border border-line bg-white px-4 text-[14px] font-semibold hover:bg-canvas">
        <Icon name="plus" size={16} />{L('Добавить характеристику', 'Сипаттама қосу', 'Add a characteristic')}
      </button>
      {open && (
        <Floating anchor={ref} width={280} onClose={() => setOpen(false)}>
          {options.length > 0 && <div role="listbox" className="max-h-[320px] overflow-y-auto p-1">
            {options.map(([id, t]) => <button key={id} type="button" role="option" aria-selected={false} onClick={() => add(id)} className="flex h-10 w-full items-center rounded-lg px-2.5 text-left text-[14px] hover:bg-canvas">{t}</button>)}
          </div>}
          <button type="button" onClick={() => { setOpen(false); setName({ ru: '', kk: '', en: '' }) }} className="flex h-11 w-full items-center gap-2 border-t border-line px-3.5 text-left text-[14px] font-medium text-brand hover:bg-canvas"><Icon name="plus" size={16} />{L('Новая характеристика', 'Жаңа сипаттама', 'New characteristic')}</button>
        </Floating>
      )}
      {name && (
        <Dialog title={L('Новая характеристика', 'Жаңа сипаттама', 'New characteristic')} onClose={() => setName(null)} footer={<>
          <Btn onClick={() => setName(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn>
          <Btn look="primary" disabled={name.ru.trim().length < 2 || exists} onClick={() => { const n = { ru: name.ru.trim(), kk: name.kk.trim(), en: name.en.trim() }; add(addDirItem('specs', n)); setName(null); toast(`${L('Добавлено', 'Қосылды', 'Added')}: ${SM.tx(n)}`) }}>{L('Добавить', 'Қосу', 'Add')}</Btn>
        </>}>
          <div className="flex flex-col gap-2.5"><NameFields autoFocus label={L('Название', 'Атауы', 'Name')} value={name} onChange={setName} error={exists ? L('Такая уже есть', 'Мұндай бар', 'It already exists') : ''} /></div>
        </Dialog>
      )}
    </div>
  )
}
