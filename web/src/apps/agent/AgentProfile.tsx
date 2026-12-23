import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { ScreenHeader } from '../shop/ScreenHeader'
import { zoneOf } from './agentData'
import { manager, support, initials, me, role, courier, vehicle } from './role'

const LANGS = [['ru', 'Русский'], ['kk', 'Қазақша'], ['en', 'English']] as const
const tel = (phone: string) => 'tel:' + phone.replace(/[^+\d]/g, '')

/** Profile (both roles): person → own details, who to call, language, sign out. The role comes from the account (the demo switches it above the phone). */
export function AgentProfile({ onDetails, onSignOut }: { onDetails: () => void; onSignOut: () => void }) {
  const SM = useSM()
  const [langOpen, setLangOpen] = useState(false)
  const [askOut, setAskOut] = useState(false)
  const r = role()
  const p = me(r)
  const boss = manager()
  const calls: [string, string, string, string][] = [
    ...(boss ? [['user', L('Руководитель', 'Басшы', 'Manager'), SM.nm(boss.name), boss.phone] as [string, string, string, string]] : []),
    ['chat', L('Поддержка Sauda', 'Sauda қолдауы', 'Sauda support'), support(), support()],
  ]

  return (
    <div className="min-h-full bg-canvas pb-8">
      <ScreenHeader title={L('Профиль', 'Профиль', 'Profile')} />

      <button type="button" onClick={onDetails} className="flex w-full items-center gap-3 rounded-b-[22px] bg-white px-4 pb-5 pt-2 text-left">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand/10 text-[18px] font-bold text-brand">{initials(p.name)}</span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[18px] font-semibold">{p.name}</b>
          <span className="block truncate text-[13px] text-muted">{p.sub}</span>
        </span>
        <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
      </button>

      {/* who to call */}
      <div className="mx-4 mt-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">
        {calls.map(([ic, label, value, phone]) => (
          <a key={label} href={tel(phone)} className="flex items-center gap-3 px-4 py-3 hover:bg-canvas/60">
            <Icon name={ic} size={21} className="shrink-0 text-muted" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px]">{label}</span>
              <span className="block truncate text-[13px] text-muted">{value}</span>
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-050 text-brand"><Icon name="phone" size={17} /></span>
          </a>
        ))}
      </div>

      <div className="mx-4 mt-3 overflow-hidden rounded-2xl bg-white">
        <button type="button" onClick={() => setLangOpen(true)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-canvas/60">
          <Icon name="globe" size={21} className="shrink-0 text-muted" />
          <span className="flex-1 text-[15px]">{L('Язык', 'Тіл', 'Language')}</span>
          <span className="text-[14px] text-muted">{LANGS.find(l => l[0] === SM.lang)?.[1]}</span>
          <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
        </button>
      </div>

      <button type="button" onClick={() => setAskOut(true)}
        className="mx-4 mt-3 w-[calc(100%-2rem)] rounded-2xl bg-white py-3.5 text-[15px] font-semibold text-[#FF3B30]">
        {L('Выйти', 'Шығу', 'Sign out')}
      </button>

      {askOut && (
        <Sheet title={L('Выйти из аккаунта?', 'Аккаунттан шығу керек пе?', 'Sign out?')} onClose={() => setAskOut(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setAskOut(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30]" onClick={() => { setAskOut(false); onSignOut() }}>{L('Выйти', 'Шығу', 'Sign out')}</Button>
          </div>}>
          <p className="pb-2 text-[15px] text-muted">{L('Чтобы войти снова, понадобятся логин и пароль.', 'Қайта кіру үшін логин мен құпиясөз керек.', 'You’ll need your login and password to sign in again.')}</p>
        </Sheet>
      )}

      {langOpen && (
        <Sheet title={L('Язык', 'Тіл', 'Language')} onClose={() => setLangOpen(false)}>
          <div className="divide-y divide-line pb-3">
            {LANGS.map(([id, name]) => (
              <button key={id} type="button" onClick={() => { SM.setLang(id); setLangOpen(false) }}
                className={`flex h-[52px] w-full items-center text-left text-[16px] ${SM.lang === id ? 'font-semibold text-brand' : ''}`}>
                <span className="flex-1">{name}</span>
                {SM.lang === id && <Icon name="check" size={19} stroke={2.4} />}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** /agent/profile/details: what the office has on file. Read-only: staff accounts are managed in the admin panel. */
export function ProfileDetails({ onBack }: { onBack: () => void }) {
  const SM = useSM()
  const r = role()
  const p = me(r)
  const a = SM.agent()
  const rows: [string, string][] = [
    [L('Имя', 'Аты-жөні', 'Name'), p.name],
    [L('Телефон', 'Телефон', 'Phone'), p.phone],
    [L('Должность', 'Лауазымы', 'Position'), r === 'agent' ? L('Агент', 'Агент', 'Agent') : L('Доставщик', 'Курьер', 'Courier')],
    ...(r === 'agent' ? [
      [L('Районы', 'Аудандар', 'Districts'), zoneOf(a)],
      [L('Работает с', 'Жұмыс бастады', 'Since'), SM.date(a.since, true)],
    ] : [
      [L('Машина', 'Көлік', 'Van'), vehicle().model],
      [L('Госномер', 'Мемлекеттік нөмір', 'Plate'), vehicle().plate],
      [L('Работает с', 'Жұмыс бастады', 'Since'), SM.date(courier().since, true)],
    ]) as [string, string][],
  ]
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Мои данные', 'Менің деректерім', 'My details')} onBack={onBack} />
      <div className="flex-1 pb-8 pt-3">
        <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4 py-1">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3 text-[15px]"><span className="shrink-0 text-muted">{k}</span><b className="text-right font-medium">{v}</b></div>
          ))}
        </div>
        <p className="px-4 pt-2.5 text-[13px] text-muted">{L('Изменить данные может руководитель', 'Деректерді басшы өзгерте алады', 'Your manager can change these')}</p>
      </div>
    </div>
  )
}
