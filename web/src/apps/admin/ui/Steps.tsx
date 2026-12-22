import { Icon } from '../../../ui/Icon'

export type Step = { id: string; label: string; /** filled in correctly */ done?: boolean; /** has fields to fix */ bad?: boolean; locked?: boolean }

/** Numbered steps of a long form. A click opens a step unless it is locked. */
export function Steps({ value, items, onPick }: { value: string; items: Step[]; onPick: (id: string) => void }) {
  return (
    <ol className="flex rounded-2xl bg-white p-1.5">
      {items.map(({ id, label, done, bad, locked }, k) => {
        const on = id === value
        return (
          <li key={id} className="flex-1">
            <button type="button" aria-current={on ? 'step' : undefined} disabled={locked} onClick={() => onPick(id)}
              className={`flex h-11 w-full items-center justify-center gap-2.5 rounded-xl px-3 text-[14px] font-medium ${on ? 'bg-brand-050 text-brand' : locked ? 'text-[#A5A7AD]' : 'hover:bg-canvas'}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${bad ? 'bg-[#D92D20] text-white' : on ? 'bg-brand text-white' : done ? 'bg-brand-050 text-brand' : 'bg-canvas text-muted'}`}>
                {bad ? '!' : done && !on ? <Icon name="check" size={14} stroke={2.6} /> : k + 1}
              </span>
              <span className="truncate">{label}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
