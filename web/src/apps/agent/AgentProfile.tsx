import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { toast } from '../../ui/Toast'
import { Button } from '../../ui/Button'
import { ScreenHeader } from '../shop/ScreenHeader'
import { me, initials, role, type Role } from './role'

const LANGS = [['ru', 'Русский'], ['kk', 'Қазақша'], ['en', 'English']] as const

/** Profile (both roles): person card, role switch (demo), settings, sign out. */
export function AgentProfile({ onRole, onSignOut }: { onRole: (r: Role) => void; onSignOut: () => void }) {
  const SM = useSM()
  const [langOpen, setLangOpen] = useState(false)
  const [askOut, setAskOut] = useState(false)
  const r = role()
  const p = me(r)
  const synced = (SM.S.sd[0] || {}).tm || '09:58'
  const roles: [Role, string, string][] = [
    ['agent', 'users', L('Агент', 'Агент', 'Agent')],
    ['courier', 'truck', L('Доставщик', 'Курьер', 'Courier')],
  ]
  const rows: [string, string, string, () => void][] = [
    ['refresh', L('Данные', 'Деректер', 'Data'), `${L('синхронизировано', 'синхрондалды', 'synced')} ${synced}`,
      () => toast(L('Маршрут и клиенты обновлены', 'Маршрут пен клиенттер жаңартылды', 'Route and clients updated'))],
    ...(r === 'courier' ? [['scan', L('Планшет для приёмки', 'Қабылдау планшеті', 'Check-in tablet'), L('подключён', 'қосылған', 'connected'),
      () => toast(L('Планшет подключён: подпись и оплата', 'Планшет қосылған: қолтаңба және төлем', 'Tablet connected: signature and payment'))]] as [string, string, string, () => void][] : []),
    ['globe', L('Язык', 'Тіл', 'Language'), LANGS.find(l => l[0] === SM.lang)?.[1] ?? '', () => setLangOpen(true)],
    ['phone', L('Поддержка Sauda', 'Sauda қолдауы', 'Sauda support'), '+7 727 355 00 00', () => { location.href = 'tel:+77273550000' }],
  ]

  return (
    <div className="min-h-full bg-canvas pb-8">
      <ScreenHeader title={L('Профиль', 'Профиль', 'Profile')} />

      {/* person */}
      <div className="flex items-center gap-3 bg-white px-4 pb-5 pt-2">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand/10 text-[18px] font-bold text-brand">{initials(p.name)}</span>
        <div className="min-w-0">
          <b className="block truncate text-[17px] font-semibold">{p.name}</b>
          <span className="block truncate text-[13px] text-muted">{p.sub}</span>
          <span className="block truncate text-[13px] text-muted">{p.phone}</span>
        </div>
      </div>

      {/* role (demo: after sign-in the role comes from the account) */}
      <h3 className="px-4 pb-2 pt-5 text-[13px] font-semibold uppercase tracking-wide text-muted">{L('Роль', 'Рөл', 'Role')}</h3>
      <div className="mx-4 rounded-2xl bg-white p-1.5">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
          {roles.map(([id, ic, label]) => (
            <button key={id} type="button" onClick={() => id !== r && onRole(id)} aria-pressed={id === r}
              className={`flex h-10 items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold transition-colors ${id === r ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>
              <Icon name={ic} size={17} />{label}
            </button>
          ))}
        </div>
      </div>
      <p className="px-4 pt-2 text-[13px] text-muted">{L('В демо роль переключается здесь.', 'Демода рөл осы жерде ауысады.', 'In the demo the role is switched here.')}</p>

      {/* settings */}
      <div className="mx-4 mt-4 overflow-hidden rounded-2xl bg-white">
        {rows.map(([ic, label, value, onClick], i) => (
          <button key={ic} type="button" onClick={onClick} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left ${i ? 'border-t border-line' : ''}`}>
            <Icon name={ic} size={20} className="text-muted" />
            <span className="flex-1 text-[15px]">{label}</span>
            <span className="truncate text-[14px] text-muted">{value}</span>
            <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
          </button>
        ))}
      </div>

      <button type="button" onClick={() => setAskOut(true)}
        className="mx-4 mt-4 w-[calc(100%-2rem)] rounded-2xl bg-white py-3.5 text-[15px] font-semibold text-[#FF3B30]">
        {L('Выйти', 'Шығу', 'Sign out')}
      </button>

      {askOut && (
        <Sheet title={L('Выйти из аккаунта?', 'Аккаунттан шығу керек пе?', 'Sign out?')} onClose={() => setAskOut(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setAskOut(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30]" onClick={() => { setAskOut(false); onSignOut() }}>{L('Выйти', 'Шығу', 'Sign out')}</Button>
          </div>}>
          <p className="pb-2 text-[15px] text-muted">{L('Чтобы войти снова, понадобится код из SMS.', 'Қайта кіру үшін SMS коды керек.', 'You\'ll need an SMS code to sign in again.')}</p>
        </Sheet>
      )}

      {langOpen && (
        <Sheet title={L('Язык', 'Тіл', 'Language')} onClose={() => setLangOpen(false)}>
          <div className="overflow-hidden rounded-2xl bg-canvas">
            {LANGS.map(([id, name], i) => (
              <button key={id} type="button" onClick={() => { SM.setLang(id); setLangOpen(false) }}
                className={`flex w-full items-center px-4 py-3.5 text-left text-[15px] ${i ? 'border-t border-line' : ''}`}>
                <span className="flex-1">{name}</span>
                <span className={`grid size-[22px] place-items-center rounded-full border-2 ${SM.lang === id ? 'border-brand' : 'border-line'}`}>
                  {SM.lang === id && <i className="size-3 rounded-full bg-brand" />}
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
