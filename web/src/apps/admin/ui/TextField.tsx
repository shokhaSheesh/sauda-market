import { NumInput } from '../../../ui/NumInput'

/** One-line text field with its name inside. `numeric`: whole numbers, shown with spaces between thousands. */
export function TextField({ label, value, onChange, onEnter, placeholder, numeric, autoFocus }: { label: string; value: string; onChange: (v: string) => void; onEnter?: () => void; placeholder?: string; numeric?: boolean; autoFocus?: boolean }) {
  const rest = {
    autoFocus, placeholder, onKeyDown: (e: { key: string }) => { if (e.key === 'Enter') onEnter?.() },
    className: 'min-w-0 flex-1 text-right font-medium tabular-nums outline-none placeholder:font-normal placeholder:text-[#C4C6CC]',
  }
  return (
    <label className="flex h-10 items-center gap-3 rounded-[10px] border border-line bg-white px-3 text-[14px] focus-within:border-brand">
      <span className="whitespace-nowrap text-muted">{label}</span>
      {numeric ? <NumInput value={value} onChange={onChange} {...rest} /> : <input value={value} onChange={e => onChange(e.target.value)} {...rest} />}
    </label>
  )
}
