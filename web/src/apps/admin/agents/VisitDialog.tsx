import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { daySlots, GOAL, moveVisit, type Visit } from '../../agent/agentData'
import { addVisit, clientsOf, goalFor } from '../../agent/clientData'
import { adminRole } from '../access'
import { DateField } from '../ui/DateField'
import { Btn, Info } from '../ui/Page'
import { SelectField } from '../ui/SelectField'
import { agentName, working } from './agentsData'

/** New visit (agent → client → day → free time), or another time for a planned one. The goal follows the client's stage, as in the agent app. */
export function VisitDialog({ visit, agent = '', onClose }: { visit?: Visit; agent?: string; onClose: () => void }) {
  const SM = useSM()
  const [who, setWho] = useState(visit?.agent ?? agent), [shop, setShop] = useState(visit?.shop ?? '')
  const [date, setDate] = useState<string>(visit && visit.date >= SM.TODAY ? visit.date : SM.TODAY), [time, setTime] = useState(visit?.time ?? '')
  const slots = who ? daySlots(date, visit?.id, who).filter(s => s.free) : []
  const same = !!visit && date === visit.date && time === visit.time, ok = !!shop && slots.some(s => s.time === time) && !same
  const save = () => {
    if (visit) moveVisit(visit.id, date, time, adminRole()); else addVisit(shop, date, time, adminRole())
    onClose(); toast(visit ? L('Визит перенесён', 'Сапар ауыстырылды', 'Visit moved') : L('Визит добавлен', 'Сапар қосылды', 'Visit added'))
  }
  return (
    <Dialog title={visit ? L('Перенести визит', 'Сапарды ауыстыру', 'Move the visit') : L('Новый визит', 'Жаңа сапар', 'New visit')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={save}>{visit ? L('Перенести', 'Ауыстыру', 'Move') : L('Добавить', 'Қосу', 'Add')}</Btn></>}>
      <div className="flex flex-col gap-2.5">
        {visit ? <div><Info k={L('Агент', 'Агент', 'Agent')}>{agentName(visit.agent)}</Info><Info k={L('Клиент', 'Клиент', 'Client')}>{SM.nm(SM.shop(visit.shop).name)}</Info></div> : <>
          <SelectField label={L('Агент', 'Агент', 'Agent')} value={who} options={working().filter(a => clientsOf(a.id).length).map((a): [string, string] => [a.id, SM.nm(a.name)])} onPick={v => { setWho(v); setShop(''); setTime('') }} />
          {who && <SelectField label={L('Клиент', 'Клиент', 'Client')} value={shop} options={clientsOf(who).map((c): [string, string] => [c.id, SM.nm(c.name)])} onPick={setShop} />}
        </>}
        <DateField label={L('Дата', 'Күні', 'Date')} value={date} min={SM.TODAY} onChange={setDate} />
        {who && (slots.length
          ? <SelectField label={L('Свободное время', 'Бос уақыт', 'Free time')} value={slots.some(s => s.time === time) ? time : ''} options={slots.map((s): [string, string] => [s.time, s.time])} onPick={setTime} />
          : <p className="px-1 text-[13px] text-muted">{L('В этот день свободного времени нет', 'Бұл күні бос уақыт жоқ', 'No free time on this day')}</p>)}
        {shop && !visit && <Info k={L('Цель', 'Мақсаты', 'Goal')}>{GOAL[goalFor(shop)]()}</Info>}
      </div>
    </Dialog>
  )
}
