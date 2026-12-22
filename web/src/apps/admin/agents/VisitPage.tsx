import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, districtOf } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { toast } from '../../../ui/Toast'
import { cancelVisit, GOAL, offOf, recOf, vState } from '../../agent/agentData'
import { adminRole, canEdit, roleName, type AdminRole } from '../access'
import { addrOf, clientById } from '../clients/clientsData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { addedBy, agentName, movedBy, visitOf } from './agentsData'
import { VisitDialog } from './VisitDialog'
import { stateCls, stateText } from './Visits'

/** /admin/visits/:id — what the agent did at the shop. A planned visit can be moved or cancelled. */
export function VisitPage() {
  const SM = useSM()
  const { id = '' } = useParams(), back = useBack('/admin/visits')
  const [ask, setAsk] = useState<'move' | 'cancel' | null>(null)
  const v = visitOf(id)
  if (!v) return <Navigate to="/admin/visits" replace />
  const st = vState(v), rec = recOf(v), off = offOf(v), c = clientById(v.shop)!, order = rec?.order ? SM.order(rec.order) : null
  const began = st === 'work' || st === 'done', full = st === 'done' && !rec?.steps // finished before this demo: the whole training was done
  const steps = SM.D.trainSteps as { id: string; t: unknown }[], n = full ? steps.length : Object.keys(rec?.steps ?? {}).length
  const cancel = () => { cancelVisit(v.id, adminRole()); setAsk(null); toast(L('Визит отменён', 'Сапар тоқтатылды', 'Visit cancelled')) }
  const link = 'text-brand hover:underline'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={SM.nm(c.name)} sub={`${GOAL[v.goal]()} · ${SM.date(v.date, true)}, ${v.time}`} aside={<span className={`whitespace-nowrap text-[15px] font-semibold ${stateCls(st)}`}>{stateText(st)}</span>}
        actions={st === 'plan' && canEdit('visits') && <>
          <Btn className="text-[#D92D20]" onClick={() => setAsk('cancel')}>{L('Отменить визит', 'Сапарды тоқтату', 'Cancel the visit')}</Btn>
          <Btn look="primary" onClick={() => setAsk('move')}>{L('Перенести', 'Ауыстыру', 'Move')}</Btn>
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={<span className="flex justify-between">{L('Обучение', 'Оқыту', 'Training')}{began && <span className="text-[14px] font-medium text-muted">{n} {L('из', '/', 'of')} {steps.length}</span>}</span>}>
            {!began ? <p className="text-[14px] text-muted">{st === 'off' ? L('Визит отменён', 'Сапар тоқтатылды', 'The visit was cancelled') : L('Агент ещё не начал визит', 'Агент сапарды әлі бастаған жоқ', 'The agent hasn’t started the visit yet')}</p>
              : steps.map(s => {
                const at = rec?.steps?.[s.id], on = full || !!at
                return (
                  <div key={s.id} className="flex items-center gap-3 border-b border-line py-2.5 text-[14px] last:border-b-0 last:pb-0">
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full ${on ? 'bg-[#16803C] text-white' : 'border border-[#C4C6CC]'}`}>{on && <Icon name="check" size={12} stroke={3} />}</span>
                    <span className={`flex-1 ${on ? '' : 'text-muted'}`}>{SM.tx(s.t)}</span>{at && <span className="tabular-nums text-muted">{at}</span>}
                  </div>
                )
              })}
          </Card>
          {rec?.note && <Card title={L('Комментарий агента', 'Агент пікірі', 'Agent’s comment')}><p className="whitespace-pre-wrap text-[14px]">{rec.note}</p></Card>}
        </div>
        <div className="flex flex-col gap-4">
          <Card title={L('Визит', 'Сапар', 'Visit')}>
            <Info k={L('Агент', 'Агент', 'Agent')}><Link to={`/admin/agents/${v.agent}`} className={link}>{agentName(v.agent)}</Link></Info>
            <Info k={L('Добавил', 'Қосқан', 'Added by')}>{addedBy(v)}</Info>
            <Info k={L('Перенёс', 'Ауыстырған', 'Moved by')}>{movedBy(v)}</Info>
            <Info k={L('Отменил', 'Тоқтатқан', 'Cancelled by')}>{off && `${off.by ? roleName(off.by as AdminRole) : agentName(v.agent)}, ${off.tm}`}</Info>
            <Info k={L('Отметка GPS', 'GPS белгісі', 'GPS check')}>{rec?.gps != null && `${rec.gps} ${L('м от точки', 'м нүктеден', 'm from the outlet')}`}</Info>
            <Info k={L('Начат', 'Басталды', 'Started')}>{rec?.start}</Info>
            <Info k={L('Завершён', 'Аяқталды', 'Finished')}>{rec?.done}</Info>
            <Info k={L('Заказ', 'Тапсырыс', 'Order')}>{order && <Link to={`/admin/orders/${order.id}`} className={link}>{order.id} · {SM.money(order.total)}</Link>}</Info>
          </Card>
          <Card title={L('Клиент', 'Клиент', 'Client')}>
            <Info k={L('Название', 'Атауы', 'Name')}><Link to={`/admin/clients/${c.id}`} className={link}>{SM.nm(c.name)}</Link></Info>
            <Info k={L('Владелец', 'Иесі', 'Owner')}>{SM.nm(c.owner)}</Info>
            <Info k={L('Телефон', 'Телефон', 'Phone')}>{c.phone}</Info>
            <Info k={L('Район', 'Аудан', 'District')}>{dirLabel('districts', districtOf(c.id))}</Info>
            <Info k={L('Адрес', 'Мекенжай', 'Address')}>{addrOf(c)}</Info>
          </Card>
        </div>
      </div>
      {ask === 'move' && <VisitDialog visit={v} onClose={() => setAsk(null)} />}
      {ask === 'cancel' && (
        <Dialog title={L('Отменить визит?', 'Сапарды тоқтату керек пе?', 'Cancel the visit?')} onClose={() => setAsk(null)}
          footer={<><Btn onClick={() => setAsk(null)}>{L('Назад', 'Артқа', 'Back')}</Btn><Btn look="danger" onClick={cancel}>{L('Отменить визит', 'Сапарды тоқтату', 'Cancel the visit')}</Btn></>}>
          <p className="text-[14px]">{L('Визит исчезнет из маршрута агента, агент получит уведомление.', 'Сапар агент маршрутынан алынады, агентке хабарлама барады.', 'The visit leaves the agent’s route, and the agent gets a notification.')}</p>
        </Dialog>
      )}
    </div>
  )
}
