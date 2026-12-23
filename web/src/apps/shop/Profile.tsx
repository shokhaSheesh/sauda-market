import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { ScreenHeader } from './ScreenHeader'
import { myPhone, myName, Avatar } from './Account'
import { useState } from 'react'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import type { Open } from './Home'

/** Profile: shop card, Sauda Club (moved here from home), settings list, sign out. */
export function Profile({ onOpen, onSignOut }: { onOpen: Open; onSignOut: () => void }) {
  const SM = useSM()
  const [askOut, setAskOut] = useState(false)
  const sh = SM.shop('s1')
  const lv = SM.level(), nx = SM.nextLevel(), v = SM.vol90('s1')
  const pc = nx ? Math.min(100, (100 * (v - lv.from)) / (nx.from - lv.from)) : 100
  const rows: [string, string, string][] = [
    ['heart', L('Избранное', 'Таңдаулылар', 'Favourites'), 'favorites'],
    ['map', L('Точки доставки', 'Жеткізу нүктелері', 'Delivery points'), 'point'],
    ['wallet', L('Долги и счета', 'Қарыздар мен шоттар', 'Debts & invoices'), 'debts'],
    ['bell', L('Уведомления', 'Хабарламалар', 'Notifications'), 'notif'],
    ['users', L('Сотрудники', 'Қызметкерлер', 'Staff'), 'staff'],
    ['info', L('Помощь', 'Көмек', 'Help'), 'help'],
  ]
  return (
    <div className="min-h-full bg-canvas pb-8">
      <ScreenHeader title={L('Профиль', 'Профиль', 'Profile')} />

      {/* shop */}
      <button onClick={() => onOpen('account')} className="flex w-full items-center gap-3 bg-white px-4 pb-5 pt-2 text-left">
        <Avatar size={56} text={18} />
        <div className="min-w-0">
          <b className="block truncate text-[17px] font-semibold">{SM.nm(sh.name)}</b>
          <span className="block truncate text-[13px] text-muted">{myName()} · {myPhone()}</span>
        </div>
        <Icon name="chev-r" size={18} className="ml-auto shrink-0 text-muted" />
      </button>

      {/* Sauda Club */}
      <button onClick={() => onOpen('loyalty')} className="mx-4 mt-4 block w-[calc(100%-2rem)] rounded-2xl bg-white p-4 text-left">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full text-white" style={{ background: `linear-gradient(135deg, ${lv.c1}, ${lv.c2})` }}><Icon name={lv.ic} size={20} /></span>
          <div className="min-w-0 flex-1">
            <small className="block text-xs text-muted">Sauda Club</small>
            <b className="text-[15px] font-semibold">{SM.lvlName(lv)} · {L('кешбек', 'кешбэк', 'cashback')} {SM.pct(lv.earn)}</b>
          </div>
          <Icon name="chev-r" size={18} className="text-muted" />
        </div>
        <div className="mt-4"><small className="block text-xs text-muted">{L('Кешбек', 'Кешбэк', 'Cashback')}</small><b className="text-[22px] font-bold">{SM.money(SM.cbBal())}</b></div>
        {nx && <>
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-canvas"><i className="block h-full rounded-full bg-brand" style={{ width: `${pc.toFixed(1)}%` }} /></span>
          <span className="mt-1.5 block text-xs text-muted">{L('До уровня', 'Деңгейге дейін', 'To')} {SM.lvlName(nx)} — {SM.money(nx.from - v)}</span>
        </>}
      </button>

      {/* settings */}
      <div className="mx-4 mt-4 overflow-hidden rounded-2xl bg-white">
        {rows.map(([ic, label, to], i) => (
          <button key={to} onClick={() => onOpen(to)} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left ${i ? 'border-t border-line' : ''}`}>
            <Icon name={ic} size={20} className="text-muted" /><span className="flex-1 text-[15px]">{label}</span><Icon name="chev-r" size={18} className="text-muted" />
          </button>
        ))}
      </div>

      <button onClick={() => setAskOut(true)} className="mx-4 mt-4 w-[calc(100%-2rem)] rounded-2xl bg-white py-3.5 text-[15px] font-semibold text-[#FF3B30]">
        {L('Выйти', 'Шығу', 'Sign out')}
      </button>

      {askOut && (
        <Sheet title={L('Выйти из аккаунта?', 'Аккаунттан шығу керек пе?', 'Sign out?')} onClose={() => setAskOut(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setAskOut(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30]" onClick={() => { setAskOut(false); onSignOut() }}>{L('Выйти', 'Шығу', 'Sign out')}</Button>
          </div>}>
          <p className="px-4 pb-2 text-[15px] text-muted">{L('Чтобы войти снова, понадобится код из SMS.', 'Қайта кіру үшін SMS коды керек.', 'You\'ll need an SMS code to sign in again.')}</p>
        </Sheet>
      )}
    </div>
  )
}
