/** One-line text field with its name inside. */
export function TextField({ label, value, onChange, onEnter, placeholder, numeric, autoFocus }: { label: string; value: string; onChange: (v: string) => void; onEnter?: () => void; placeholder?: string; numeric?: boolean; autoFocus?: boolean }) {
  return (
    <label className="flex h-10 items-center gap-3 rounded-[10px] border border-line bg-white px-3 text-[14px] focus-within:border-brand">
      <span className="whitespace-nowrap text-muted">{label}</span>
      <input autoFocus={autoFocus} inputMode={numeric ? 'numeric' : undefined} value={value} placeholder={placeholder}
        onChange={e => onChange(numeric ? e.target.value.replace(/\D/g, '').slice(0, 9) : e.target.value)} onKeyDown={e => { if (e.key === 'Enter') onEnter?.() }}
        className="min-w-0 flex-1 text-right font-medium tabular-nums outline-none placeholder:font-normal placeholder:text-[#C4C6CC]" />
    </label>
  )
}
