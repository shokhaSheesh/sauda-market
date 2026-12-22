import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { L } from '../sm/useSM'
import { Icon } from './Icon'

/** Centered dialog for the desktop panel (the phone apps use Sheet). */
export function Dialog({ title, wide, onClose, footer, children }: { wide?: boolean; title: string; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className={`relative flex max-h-full w-full ${wide ? 'max-w-[760px]' : 'max-w-[440px]'} flex-col rounded-2xl bg-white shadow-xl`}>
        <div className="flex items-center justify-between px-6 pb-3 pt-5">
          <h3 className="text-[18px] font-bold tracking-[-0.2px]">{title}</h3>
          <button type="button" onClick={onClose} aria-label={L('Закрыть', 'Жабу', 'Close')} className="grid size-8 place-items-center rounded-full hover:bg-canvas"><Icon name="x" size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
