/** Underlined tabs, with counts when given. */
export function Tabs({ value, items, onPick }: { value: string; items: { id: string; label: string; n?: number }[]; onPick: (id: string) => void }) {
  return (
    <div className="flex gap-5 border-b border-line">
      {items.map(({ id, label, n }) => {
        const on = value === id
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => onPick(id)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 text-[14px] font-medium ${on ? 'border-brand text-brand' : 'border-transparent text-ink/70 hover:text-ink'}`}>
            {label}{n != null && <span className={on ? '' : 'text-muted'}> {n}</span>}
          </button>
        )
      })}
    </div>
  )
}
