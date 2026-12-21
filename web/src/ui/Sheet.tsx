import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

/** Bottom sheet inside the phone frame: dimmed backdrop, grabber, title row, scrollable body, pinned footer. */
export function Sheet({ title, onClose, left, footer, children }: {
  title: string; onClose: () => void; left?: ReactNode; footer?: ReactNode; children: ReactNode
}) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const host = document.getElementById('phone-overlay')
  if (!host) return null
  return createPortal(
    <div className="absolute inset-0 flex flex-col justify-end">
      <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} />
      <div role="dialog" aria-label={title}
        className="relative flex max-h-[88%] animate-sheet-up flex-col rounded-t-[22px] bg-white shadow-[0_-8px_30px_rgba(0,0,0,.12)]">
        <span className="mx-auto mt-2 h-[5px] w-9 rounded-full bg-line" />
        <div className="flex h-12 items-center px-4">
          <div className="w-20">{left}</div>
          <h3 className="flex-1 text-center text-[17px] font-semibold">{title}</h3>
          <div className="flex w-20 justify-end">
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-full bg-canvas text-ink hover:bg-line">
              <Icon name="x" size={16} stroke={2.2} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4">{children}</div>
        {footer && <div className="border-t border-line px-4 pb-7 pt-3">{footer}</div>}
      </div>
    </div>,
    host,
  )
}
