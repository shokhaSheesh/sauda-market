import { zoneOf } from '../../agent/agentData'
import { ownerOf } from '../../agent/clientData'
import { useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { BackButton, Button } from '../../../ui/Button'
import { activateShop, scannedShop } from '../../agent/activation'

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-3 border-t border-line py-2 text-[13px]"><span className="text-muted">{k}</span><b className="text-right font-semibold">{v}</b></div>
)

/** "Shop found": details the agent entered, then activate. */
export function ShopFound({ onBack, onActivate }: { onBack: () => void; onActivate: () => void }) {
  const [id] = useState(scannedShop) // the shop whose QR the agent is showing
  const sh = SM.shop(id); const ag = SM.agent(ownerOf(id))
  const initials = ag.name.split(' ').map((x: string) => x[0]).join('')
  return (
    <div className="flex min-h-full flex-col bg-white px-5 pb-6 pt-[58px]">
      <div className="-ml-2"><BackButton onClick={onBack} /></div>
      <h1 className="mt-4 font-display text-[28px] font-bold tracking-[-0.5px]">{L('Магазин найден', 'Дүкен табылды', 'Shop found')}</h1>
      <p className="mb-5 mt-2 text-[15px] text-muted">{L('Агент уже внёс данные — проверьте и активируйте', 'Агент деректерді енгізді — тексеріп, белсендіріңіз', 'The agent has entered the details — check them and activate')}</p>
      <div className="rounded-2xl border border-line p-4">
        <div className="mb-2 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-canvas text-ink/60"><Icon name="building" size={20} /></span>
          <div className="min-w-0 flex-1"><b className="block truncate text-sm">{SM.nm(sh.name)}</b><div className="truncate text-xs text-muted">{SM.nm(sh.legal)}</div></div>
          <Icon name="check-c" size={22} className="text-brand" />
        </div>
        <Row k={L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN')} v={sh.bin} />
        <Row k={L('Адрес', 'Мекенжай', 'Address')} v={SM.nm(sh.district)} />
        <Row k={L('Владелец', 'Иесі', 'Owner')} v={SM.nm(sh.owner)} />
        <Row k={L('Касса', 'Касса', 'Till')} v={sh.pos || '—'} />
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-4">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-050 text-sm font-bold text-brand">{initials}</span>
        <div><b className="block text-sm">{SM.nm(ag.name)}</b><div className="text-xs text-muted">{L('Агент Sauda · подключил вас', 'Sauda агенті · сізді қосты', 'Sauda agent · onboarded you')} · {zoneOf(ag)}</div></div>
      </div>
      <div className="mt-auto pt-6">
        <p className="mb-3 text-center text-[11.5px] text-muted">{L('Активируя, вы принимаете оферту Sauda и согласие на обработку данных', 'Белсендіре отырып, Sauda офертасын және деректерді өңдеуге келісімді қабылдайсыз', 'By activating, you accept the Sauda offer and data processing consent')}</p>
        <Button onClick={() => { activateShop(id); onActivate() }}>{L('Активировать магазин', 'Дүкенді белсендіру', 'Activate the shop')}</Button>
      </div>
    </div>
  )
}
