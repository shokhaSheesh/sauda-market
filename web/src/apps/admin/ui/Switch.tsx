export function Switch({ label, on, onChange, bare }: { label: string; on: boolean; onChange: (on: boolean) => void; /** only the switch, for table rows */ bare?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={e => { e.stopPropagation(); onChange(!on) }} className={`flex h-10 items-center text-[14px] ${bare ? '' : 'w-full justify-between px-1'}`}>
      {!bare && label}
      <span className={`h-6 w-10 rounded-full p-0.5 transition-colors ${on ? 'bg-brand' : 'bg-[#C4C6CC]'}`}><span className={`block size-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-4' : ''}`} /></span>
    </button>
  )
}
