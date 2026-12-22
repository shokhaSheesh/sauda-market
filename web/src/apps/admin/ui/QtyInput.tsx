import { useRef } from 'react'
import { L } from '../../../sm/useSM'
import { toast } from '../../../ui/Toast'

export const savedToast = () => toast(L('Сохранено', 'Сақталды', 'Saved'))

/** Quantity in a table row. Every change is saved at once; «Сохранено» appears when the person leaves the field. */
export function QtyInput({ label, value, onChange, onClear }: { /** Lets the field be empty: «not counted» isn't 0. */ onClear?: () => void; label: string; value?: number; onChange: (n: number) => void }) {
  const was = useRef(value)
  return (
    <input inputMode="numeric" value={value ?? ''} aria-label={label} onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 5); if (!d && onClear) onClear(); else onChange(Number(d)) }}
      onFocus={e => { was.current = value; e.target.select() }} onBlur={() => { if (was.current !== value) savedToast() }}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
      className="h-10 w-[72px] rounded-[10px] border border-line bg-white text-center font-semibold outline-none focus:border-brand" />
  )
}
