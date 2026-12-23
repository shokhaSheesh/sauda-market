import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'

/** Back to where the page was opened from (keeps the list's filters), or to `fallback` when opened by a direct link. */
export function useBack(fallback: string) {
  const nav = useNavigate(), { key } = useLocation()
  return () => { if (key === 'default') nav(fallback, { replace: true }); else nav(-1) }
}

/** Page title row: back arrow on inner pages, a status next to the title, actions on the right. */
export function PageHead({ title, sub, aside, onBack, actions, pin }: { pin?: boolean; title: string; sub?: ReactNode; aside?: ReactNode; onBack?: () => void; actions?: ReactNode }) {
  return (
    <div className={`flex min-h-10 items-center gap-3 ${pin ? 'sticky top-16 z-20 -mx-8 -my-2 bg-canvas px-8 py-2' : ''}`}>
      {onBack && (
        <button type="button" onClick={onBack} aria-label={L('Назад', 'Артқа', 'Back')} className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-black/5"><Icon name="chev-l" size={20} /></button>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[24px] font-bold tracking-[-0.4px]">{title}</h1>{aside}
        </div>
        {sub && <div className="text-[13px] text-muted">{sub}</div>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

/** Desktop-sized button. */
export function Btn({ look = 'plain', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: 'primary' | 'plain' | 'danger' }) {
  const c = {
    primary: 'bg-brand text-white hover:bg-brand-600 disabled:bg-line disabled:text-[#A5A7AD]',
    plain: 'border border-line bg-white hover:bg-canvas',
    danger: 'bg-[#D92D20] text-white hover:bg-[#B42318] disabled:bg-line disabled:text-[#A5A7AD]',
  }[look]
  return <button type="button" className={`flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold disabled:cursor-default ${c} ${className}`} {...rest} />
}

export function Card({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white p-5 ${className}`}>
      {title && <h2 className="mb-2 text-[16px] font-bold tracking-[-0.2px]">{title}</h2>}
      {children}
    </section>
  )
}

/** A form that can only be read: nothing inside can be pressed or typed in, links still work. */
export const ReadOnly = ({ on, children }: { on: boolean; children: ReactNode }) => <fieldset disabled={on} className="contents">{children}</fieldset>

/** «Label … value» line inside a card. Nothing is drawn for an empty value. */
export function Info({ k, children }: { k: string; children?: ReactNode }) {
  if (children == null || children === '' || children === false) return null
  return (
    <div className="flex justify-between gap-4 py-1.5 text-[14px]">
      <span className="shrink-0 text-muted">{k}</span><span className="min-w-0 text-right">{children}</span>
    </div>
  )
}
