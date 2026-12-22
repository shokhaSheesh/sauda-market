import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

/** Panel attached to a field but drawn above everything, so dialogs and tables don't cut it off. Opens down, or up when there is no room. */
export function Floating({ anchor, width, onClose, children }: { anchor: RefObject<HTMLElement | null>; width?: number; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null)
  const close = useRef(onClose), up = useRef(false)
  useEffect(() => { close.current = onClose })
  useLayoutEffect(() => {
    // `keep`: the list only got shorter or longer (search), so it stays on the same side of the field
    const place = (keep = false) => {
      const a = anchor.current?.getBoundingClientRect(), h = ref.current?.offsetHeight ?? 0
      if (!a) return
      const w = width ?? a.width, below = a.bottom + 6
      if (!keep) up.current = below + h > window.innerHeight - 8
      setPos({ width: w, left: Math.max(8, Math.min(a.left, window.innerWidth - w - 8)), top: up.current ? Math.max(8, a.top - h - 6) : below })
    }
    place()
    const moved = (e: Event) => { if (!(e.target instanceof Node && ref.current?.contains(e.target))) place() }
    const size = new ResizeObserver(() => place(true))
    if (ref.current) size.observe(ref.current)
    window.addEventListener('scroll', moved, true); window.addEventListener('resize', moved)
    return () => { size.disconnect(); window.removeEventListener('scroll', moved, true); window.removeEventListener('resize', moved) }
  }, [anchor, width])
  useEffect(() => {
    const out = (e: MouseEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !anchor.current?.contains(t)) close.current() }
    // Escape closes only this panel, not the dialog under it
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close.current() } }
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc, true)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc, true) }
  }, [anchor])
  return createPortal(
    <div ref={ref} data-floating className="fixed z-[90] rounded-xl bg-white shadow-xl ring-1 ring-black/5" style={{ ...pos, visibility: pos ? undefined : 'hidden' }}>{children}</div>,
    document.body,
  )
}
