import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { orderArea, whOf } from '../../shop/orderPoint'
import { Btn } from '../ui/Page'
import { RadioList } from '../ui/RadioList'
import { areasText, kgIn, kgText, needsCold, putIn, vanById, vans, whOfVan, whyNot } from './loadData'

/** Choose a van for an order by hand. Vans of the order's district come first; the others can be chosen too. */
export function VanDialog({ o, onClose }: { o: any; onClose: () => void }) {
  const SM = useSM()
  const [id, setId] = useState('')
  const area = orderArea(o), cur = SM.loadOf(o.id)?.veh, v = vanById(id)
  const list = vans().filter(x => x.id !== cur && whOfVan(x) === whOf(o)).sort((a, b) => Number(b.areas.includes(area)) - Number(a.areas.includes(area)))
  const save = () => {
    const ok = putIn(o.id, id)
    onClose()
    if (ok) toast(`${o.id} → ${v!.plate}`); else toast(L('Не удалось, машина уже занята', 'Болмады, көлік бос емес', 'The van is no longer available'), 'error')
  }
  return (
    <Dialog title={L('Выберите машину', 'Көлікті таңдаңыз', 'Choose a van')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!v} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <p className="mb-2 text-[14px] text-muted">{o.id} · {dirLabel('districts', area)} · {kgText(SM.kgOfOrder(o))}</p>
      <RadioList label={L('Машина', 'Көлік', 'Van')} value={id} onPick={setId} items={list.map(x => {
        const no = whyNot(x, o)
        return { id: x.id, title: x.plate, disabled: !!no, sub: no || `${areasText(x)} · ${L('свободно', 'бос', 'free')} ${kgText(x.kg - kgIn(x))}` }
      })} />
      {v && !v.cool && needsCold(o) && <p className="mt-3 text-[14px] text-[#A35A00]">{L('В этой машине нет холода, а в заказе есть охлаждённые товары.', 'Бұл көлікте салқындатқыш жоқ, ал тапсырыста салқын тауарлар бар.', 'This van isn’t cooled, and the order has chilled goods.')}</p>}
      {v && !v.areas.includes(area) && <p className="mt-3 text-[14px] text-[#A35A00]">{L('Эта машина обычно ездит в другие районы.', 'Бұл көлік әдетте басқа аудандарға барады.', 'This van usually goes to other districts.')}</p>}
    </Dialog>
  )
}
