import { useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { canSee, GROUPS, me, rolesText, signOut } from '../access'

const KEY = 'sauda.admin.sidebar'
type Tip = { text: string; left: number; top: number }

/** Sections of the panel. Collapsed, it leaves only icons, and the name appears next to the icon on hover. The browser remembers the choice. */
export function Sidebar() {
  const [small, setSmall] = useState(() => localStorage.getItem(KEY) === 'small')
  const [tip, setTip] = useState<Tip | null>(null)
  const toggle = () => { localStorage.setItem(KEY, small ? '' : 'small'); setSmall(!small); setTip(null) }
  const hint = (text: string) => {
    if (!small) return {}
    const show = (e: { currentTarget: HTMLElement }) => { const r = e.currentTarget.getBoundingClientRect(); setTip({ text, left: r.right + 10, top: r.top + r.height / 2 }) }
    const hide = () => setTip(null)
    return { 'aria-label': text, onMouseEnter: show, onFocus: show, onMouseLeave: hide, onBlur: hide }
  }
  const item = `flex h-10 w-full items-center gap-2.5 rounded-[10px] text-[14px] font-medium ${small ? 'justify-center' : 'px-3'}`
  const toggleName = small ? L('Развернуть меню', 'Мәзірді ашу', 'Expand menu') : L('Свернуть меню', 'Мәзірді жию', 'Collapse menu')
  return (
    <aside className={`sticky top-16 flex h-[calc(100vh-64px)] shrink-0 flex-col border-r border-line bg-white ${small ? 'w-16' : 'w-[232px]'}`}>
      <nav aria-label={L('Разделы', 'Бөлімдер', 'Sections')} onScroll={() => setTip(null)} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map(g => ({ g, pages: g.pages.filter(p => canSee(p.id)) })).filter(x => x.pages.length).map(({ g, pages }, i) => (
          <div key={g.label()} className={small ? (i ? 'mt-3 border-t border-line pt-3' : '') : 'mb-4'}>
            {!small && g.label() && <div className="px-3 pb-1.5 text-[12px] text-muted">{g.label()}</div>}
            {pages.map(p => (
              <NavLink key={p.id} to={`/admin/${p.id}`} {...hint(p.label())}
                className={({ isActive }) => `${item} ${isActive ? 'bg-brand-050 text-brand' : 'hover:bg-canvas'}`}>
                <Icon name={p.icon} size={18} className="shrink-0" />{!small && <span className="truncate">{p.label()}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-3">
        <div className={`mb-1 flex items-center ${small ? 'justify-center' : 'gap-2 pl-3'}`}>
          {!small && <div className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[14px] font-semibold">{SM.nm(me().name)}</b><span className="block truncate text-[12px] text-muted">{rolesText(me())}</span></div>}
          <button type="button" onClick={signOut} aria-label={L('Выйти', 'Шығу', 'Sign out')} {...hint(`${SM.nm(me().name)} · ${L('Выйти', 'Шығу', 'Sign out')}`)} className="grid size-10 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-canvas hover:text-ink"><Icon name="logout" size={18} /></button>
        </div>
        <button type="button" aria-expanded={!small} onClick={toggle} {...hint(toggleName)} className={`${item} text-muted hover:bg-canvas hover:text-ink`}>
          <Icon name="chev-l" size={18} className={`shrink-0 ${small ? 'rotate-180' : ''}`} />{!small && toggleName}
        </button>
      </div>
      {tip && createPortal(<div aria-hidden="true" className="pointer-events-none fixed z-[60] -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[13px] font-medium text-white" style={{ left: tip.left, top: tip.top }}>{tip.text}</div>, document.body)}
    </aside>
  )
}
