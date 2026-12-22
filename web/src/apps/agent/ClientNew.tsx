import { useEffect, useState, type ReactNode } from 'react'
import { SM } from '../../sm'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { ScreenHeader } from '../shop/ScreenHeader'
import { fmtPhone } from '../shop/login/PhoneNumber'
import { Select } from '../../ui/Select'
import { areaInText, dirOptions } from '../../sm/directories'
import { lookupBin, type BinResult } from './registry'

const EMPTY = { name: '', legal: '', area: '', addr: '', owner: '', phone: '', type: '', pos: '' }

/** /agent/clients/new: BIN → registry lookup + duplicate check → the rest of the outlet's details → saved as my client. */
export function ClientNew({ onBack, onOpen, onCreated }: { onBack: () => void; onOpen: (id: string) => void; onCreated: (id: string) => void }) {
  useSM()
  const [bin, setBin] = useState('')
  const [res, setRes] = useState<BinResult | null>(null)
  const [f, setF] = useState(EMPTY)
  const set = (k: keyof typeof EMPTY) => (v: string) => setF(o => ({ ...o, [k]: v }))

  const full = bin.length === 12
  useEffect(() => {
    setRes(null); setF(EMPTY)
    if (bin.length !== 12) return
    const t = setTimeout(() => {
      const r = lookupBin(bin)
      if (r.kind === 'found') { const { name, legal, addr, owner, type } = r.company; setF({ ...EMPTY, name, legal, area: areaInText(addr), addr, owner, type }) }
      setRes(r)
    }, 700)
    return () => clearTimeout(t)
  }, [bin])

  const canFill = res?.kind === 'found' || res?.kind === 'unknown'
  const ready = canFill && [f.name, f.legal, f.area, f.addr, f.owner, f.type, f.pos].every(x => x.trim()) && f.phone.length === 10
  const save = () => {
    if (!ready) return
    const { sh } = SM.agentRegister({ bin, name: f.name.trim(), legal: f.legal.trim(), area: f.area, addr: f.addr.trim(), owner: f.owner.trim(), phone: '+7 ' + fmtPhone(f.phone), type: f.type, pos: f.pos === 'none' ? null : f.pos === 'other' ? L('другая', 'басқа', 'other') : f.pos })
    onCreated(sh.id)
  }
  return (
    <form className="flex flex-col bg-white" onSubmit={e => { e.preventDefault(); save() }}>
      <ScreenHeader title={L('Новый клиент', 'Жаңа клиент', 'New client')} onBack={onBack} />
      <div className="flex-1 px-4 pb-6 pt-3">
        <Field label={L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN')} value={bin} onChange={v => setBin(v.replace(/\D/g, '').slice(0, 12))}
          numeric autoFocus placeholder={L('12 цифр', '12 сан', '12 digits')}
          right={full && !res ? <span className="text-[13px] text-muted">{L('Проверяем…', 'Тексеру…', 'Checking…')}</span>
            : res?.kind === 'found' ? <Icon name="check-c" size={21} className="text-[#16A34A]" /> : undefined} />

        {res?.kind === 'mine' && (
          <Taken title={L('Уже в вашей базе', 'Сіздің базаңызда бар', 'Already your client')} name={SM.nm(res.shop.name)} sub={SM.nm(res.shop.district)}>
            <button type="button" onClick={() => onOpen(res.shop.id)} className="mt-3 h-10 w-full rounded-[10px] bg-white text-[14px] font-semibold text-brand hover:bg-line">{L('Открыть клиента', 'Клиентті ашу', 'Open client')}</button>
          </Taken>
        )}
        {res?.kind === 'other' && (
          <Taken title={L('Закреплён за другим агентом', 'Басқа агентке бекітілген', 'Belongs to another agent')} name={SM.nm(res.shop.name)}
            sub={res.agent ? `${L('Агент', 'Агент', 'Agent')}: ${res.agent}` : undefined} />
        )}
        {res?.kind === 'unknown' && <p className="mt-2.5 text-[14px] text-[#D97706]">{L('Компания с таким БИН не найдена. Проверьте номер или заполните вручную.', 'Мұндай БСН бойынша компания табылмады. Нөмірді тексеріңіз немесе қолмен толтырыңыз.', 'No company with this BIN. Check the number or fill in by hand.')}</p>}

        {canFill && (
          <div className="mt-3 space-y-3">
            <Field label={L('Юрлицо', 'Заңды тұлға', 'Legal entity')} value={f.legal} onChange={set('legal')} />
            <Field label={L('Название точки', 'Нүкте атауы', 'Outlet name')} value={f.name} onChange={set('name')} />
            <Select label={L('Район', 'Аудан', 'District')} value={f.area} options={dirOptions('districts')} onPick={set('area')} />
            <Field label={L('Адрес', 'Мекенжай', 'Address')} value={f.addr} onChange={set('addr')} />
            <Field label={L('Владелец', 'Иесі', 'Owner')} value={f.owner} onChange={set('owner')} />
            <Field label={L('Телефон владельца', 'Иесінің телефоны', 'Owner’s phone')} value={fmtPhone(f.phone)} numeric prefix="+7" placeholder="700 000 00 00"
              onChange={v => set('phone')(v.replace(/\D/g, '').slice(0, 10))} />
            <Select label={L('Тип точки', 'Нүкте түрі', 'Outlet type')} value={f.type} options={dirOptions('outletTypes')} onPick={set('type')} />
            <Select label={L('Касса', 'Касса', 'Till')} value={f.pos} options={dirOptions('tills')} onPick={set('pos')} />
          </div>
        )}
      </div>
      {canFill && (
        <div className="sticky bottom-0 bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button type="submit" disabled={!ready}>{L('Добавить клиента', 'Клиентті қосу', 'Add client')}</Button>
        </div>
      )}
    </form>
  )
}

function Field({ label, value, onChange, placeholder, prefix, right, numeric, autoFocus }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; prefix?: string; right?: ReactNode; numeric?: boolean; autoFocus?: boolean
}) {
  return (
    <label className="flex h-[58px] items-center gap-2 rounded-xl border border-line px-3.5 focus-within:border-brand focus-within:ring-1 focus-within:ring-inset focus-within:ring-brand">
      <span className="min-w-0 flex-1">
        <small className="block text-xs leading-none text-muted">{label}</small>
        <span className="mt-1 flex gap-1.5 text-[16px] font-medium">
          {prefix && <span>{prefix}</span>}
          <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} autoComplete="off"
            inputMode={numeric ? 'numeric' : undefined} className="min-w-0 flex-1 bg-transparent caret-brand outline-none placeholder:text-[#C4C6CC]" />
        </span>
      </span>
      {right}
    </label>
  )
}

/** The BIN is already on Sauda. */
function Taken({ title, name, sub, children }: { title: string; name: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mt-3 rounded-2xl bg-canvas p-4">
      <span className="text-[13px] font-semibold text-[#D97706]">{title}</span>
      <b className="mt-1 block text-[16px] font-semibold">{name}</b>
      {sub && <span className="block text-[13px] text-muted">{sub}</span>}
      {children}
    </div>
  )
}
