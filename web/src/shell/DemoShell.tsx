import { useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { useSM, L } from '../sm/useSM'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Brand'
import { toast, Toaster } from '../ui/Toast'
import { ShopApp } from '../apps/shop/ShopApp'
import { HOME, role, setAgentMe, setCourier, setRole, signedIn, type Role } from '../apps/agent/role'
import { AgentApp } from '../apps/agent/AgentApp'
import { AdminApp } from '../apps/admin/AdminApp'

type AppId = 'shop' | 'agent' | 'admin'
const APPS: { id: AppId; icon: string; label: () => string }[] = [
  { id: 'shop', icon: 'phone', label: () => L('Приложение клиента', 'Клиент қосымшасы', 'Client app') },
  { id: 'agent', icon: 'route', label: () => L('Агент и доставщик', 'Агент және курьер', 'Agent & courier') },
  { id: 'admin', icon: 'shield', label: () => L('Админка и склад', 'Әкімші және қойма', 'Admin & warehouse') },
]

/** Demo chrome around the apps: app switcher, language, reset. */
export function DemoShell() {
  const SM = useSM()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const app = (pathname.split('/')[1] || 'shop') as AppId
  const [resetKey, setResetKey] = useState(0)
  const pick = (id: AppId) => nav(id === 'shop' ? '/shop' : `/${id}`)
  const reset = () => {
    SM.reset(); setResetKey(k => k + 1)
    if (app === 'shop') nav('/shop/welcome')
    if (app === 'agent') nav('/agent')
    if (app === 'admin') nav('/admin')
    toast(L('Демо-данные сброшены', 'Демо-деректер қалпына келтірілді', 'Demo data reset'))
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-[60] flex h-16 items-center gap-6 border-b border-black/5 bg-white/80 px-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Logo size={36} />
          <div className="leading-tight">
            <div className="text-[15px] font-extrabold text-logo">Sauda Market</div>
            <div className="text-[11px] text-muted">{L('B2B-маркетплейс · Казахстан', 'B2B-маркетплейс · Қазақстан', 'B2B marketplace · Kazakhstan')}</div>
          </div>
        </div>
        <nav className="mx-auto flex rounded-[10px] bg-black/5 p-0.5">
          {APPS.map(a => (
            <button key={a.id} onClick={() => pick(a.id)}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${app === a.id ? 'bg-white shadow-sm' : 'text-ink/70 hover:text-ink'}`}>
              <Icon name={a.icon} size={16} className="text-muted" />{a.label()}
            </button>
          ))}
        </nav>
        <button onClick={reset} className="flex items-center gap-1.5 text-[13px] text-muted hover:text-ink">
          <Icon name="refresh" size={14} />{L('Сбросить демо', 'Демоны қалпына келтіру', 'Reset demo')}
        </button>
        <div className="flex rounded-[10px] bg-black/5 p-0.5">
          {(['ru', 'kk', 'en'] as const).map(l => (
            <button key={l} onClick={() => SM.setLang(l)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${SM.lang === l ? 'bg-white shadow-sm' : 'text-ink/60'}`}>{l}</button>
          ))}
        </div>
      </header>
      <main className={`flex flex-1 ${app === 'admin' ? '' : 'justify-center p-8'}`}>
        <Routes>
          <Route path="/" element={<Navigate to="/shop/welcome" replace />} />
          <Route path="/shop/*" element={<ShopApp key={resetKey} />} />
          <Route path="/agent/*" element={<div className="flex flex-col items-center gap-5"><RoleSwitch /><AgentApp key={resetKey} /></div>} />
          <Route path="/admin/*" element={<AdminApp key={resetKey} />} />
          <Route path="*" element={<Navigate to="/shop/welcome" replace />} />
        </Routes>
      </main>
      <Toaster />
    </div>
  )
}

/** Demo only: one staff app, two roles. In real life the phone number decides the role. */
function RoleSwitch() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const cur: Role = pathname.startsWith('/agent/courier') ? 'courier' : role()
  const roles: [Role, string, string][] = [
    ['agent', 'users', L('Агент', 'Агент', 'Agent')],
    ['courier', 'truck', L('Доставщик', 'Курьер', 'Courier')],
  ]
  const SM = useSM(), off = 'text-ink/70 hover:text-ink', on = 'bg-white shadow-sm'
  return (<>
    <div className="flex rounded-[10px] bg-black/5 p-0.5">
      {roles.map(([id, icon, label]) => (
        <button key={id} type="button" aria-pressed={cur === id} onClick={() => { setRole(id); if (signedIn()) nav(HOME[id]) }}
          className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-[13px] font-semibold ${cur === id ? 'bg-white shadow-sm' : 'text-ink/70 hover:text-ink'}`}>
          <Icon name={icon} size={16} className="text-muted" />{label}
        </button>
      ))}
    </div>
    <div className="-mt-2 flex rounded-[10px] bg-black/5 p-0.5">
      {(cur === 'courier' ? SM.couriers() : SM.agents()).filter((p: any) => !p.off).map((p: any) => {
        const me = p.id === (cur === 'courier' ? SM.courierMe() : SM.agentMe())
        return (
          <button key={p.id} type="button" aria-pressed={me} onClick={() => { if (cur === 'courier') setCourier(p.id); else setAgentMe(p.id); if (signedIn()) nav(HOME[cur]) }}
            className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${me ? on : off}`}>{SM.nm(p.name)}</button>
        )
      })}
    </div>
  </>)
}
