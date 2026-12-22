import type { KeyboardEvent } from 'react'

export type RadioItem = { id: string; title: string; sub?: string; disabled?: boolean }

/** Our own radio group: one choice, arrows move between the options. */
export function RadioList({ label, value, items, onPick }: { label: string; value: string; items: RadioItem[]; onPick: (id: string) => void }) {
  const can = items.filter(i => !i.disabled)
  const focusable = can.some(i => i.id === value) ? value : can[0]?.id
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0
    if (!step || !can.length) return
    e.preventDefault()
    const next = can[(can.findIndex(i => i.id === focusable) + step + can.length) % can.length]
    onPick(next.id)
    e.currentTarget.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={key} className="-mx-3">
      {items.map(i => {
        const on = i.id === value
        return (
          <button key={i.id} data-id={i.id} type="button" role="radio" aria-checked={on} disabled={i.disabled} tabIndex={i.id === focusable ? 0 : -1} onClick={() => onPick(i.id)}
            className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left outline-none hover:bg-canvas focus-visible:bg-canvas disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand' : 'border-[#C4C6CC]'}`}>{on && <span className="size-2.5 rounded-full bg-brand" />}</span>
            <span className="min-w-0"><span className="block text-[15px]">{i.title}</span>{i.sub && <span className="block text-[13px] text-muted">{i.sub}</span>}</span>
          </button>
        )
      })}
    </div>
  )
}
