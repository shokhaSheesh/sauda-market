import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { openWhs, whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { plate } from '../supply/supplyData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { away, canDelete, cellNo, deleteVan, kgIn, kgText, loaded, onRoad, plateTaken, saveVan, VAN, vanById, vanOfCourier, vanState, whOfVan } from './loadData'

/** /admin/vehicles/new and /admin/vehicles/:id — add or edit a van. */
export function VehiclePage() {
  const { id } = useParams()
  // `key`: a fresh form for every van
  return id && !vanById(id) ? <Navigate to="/admin/vehicles" replace /> : <Form key={id ?? 'new'} id={id} />
}

function Form({ id }: { id?: string }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/vehicles')
  const v = id ? vanById(id) : undefined
  const [f, setF] = useState({ wh: v ? whOfVan(v) : openWhs()[0].id, plate: v?.plate ?? '', model: v?.model ?? '', kg: v ? String(v.kg) : '', cells: v ? String(v.cells) : '', cool: v?.cool ?? false, areas: v?.areas ?? [], courier: v?.courier ?? '', repair: !!v?.repair })
  const [tried, setTried] = useState(false)
  const [asking, setAsking] = useState(false)
  if (id && !v) return null
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const st = v && vanState(v), out = !!v && away(v), busy = out || st === 'load'
  const minCells = v ? Math.max(0, ...[...loaded(v), ...onRoad(v)].map(cellNo)) : 0, minKg = v ? kgIn(v) : 0
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
  const err = {
    plate: f.plate.trim().length < 5 ? need : plateTaken(f.plate, id) ? L('Такая машина уже есть', 'Мұндай көлік бар', 'This van is already in the list') : '',
    model: f.model.trim() ? '' : need,
    kg: !+f.kg ? need : +f.kg < minKg ? `${L('Сейчас в машине', 'Қазір көлікте', 'In the van now')} ${kgText(Math.ceil(minKg))}` : '',
    cells: !+f.cells ? need : +f.cells > 60 ? L('Не больше 60', '60-тан аспауы керек', '60 at most') : +f.cells < minCells ? `${L('Занята ячейка', 'Бос емес ұяшық', 'Cell in use:')} ${minCells}` : '',
    areas: f.areas.length ? '' : L('Выберите хотя бы один район', 'Кемінде бір ауданды таңдаңыз', 'Choose at least one district'),
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    saveVan({ ...f, id, plate: f.plate.trim(), model: f.model.trim(), kg: +f.kg, cells: +f.cells })
    savedToast()
    if (!id) back()
  }
  const problem = (k: keyof typeof err) => tried && err[k] ? <p role="alert" className="-mt-1 px-1 text-[13px] text-[#D92D20]">{err[k]}</p> : null
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={v?.plate ?? L('Новая машина', 'Жаңа көлік', 'New van')} aside={st && <span className={`text-[15px] font-semibold ${VAN[st].cls}`}>{VAN[st].t()}</span>}
        actions={<>
          {v && canDelete(v) && <Btn className="text-[#D92D20]" onClick={() => setAsking(true)}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>
        </>} />
      <div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Машина', 'Көлік', 'Van')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <TextField autoFocus={!id} label={L('Номер', 'Нөмірі', 'Plate')} value={f.plate} onChange={x => put({ plate: plate(x) })} placeholder="000 AAA 02" />{problem('plate')}
              <TextField label={L('Модель', 'Моделі', 'Model')} value={f.model} onChange={x => put({ model: x })} />{problem('model')}
              {busy ? <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(f.wh)}</Info>
                : <SelectField label={L('Склад', 'Қойма', 'Warehouse')} value={f.wh} options={openWhs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={x => put({ wh: x })} />}
              <TextField numeric label={L('Грузоподъёмность, кг', 'Жүк көтергіштігі, кг', 'Capacity, kg')} value={f.kg} onChange={x => put({ kg: x })} />{problem('kg')}
              <TextField numeric label={L('Количество ячеек', 'Ұяшық саны', 'Number of cells')} value={f.cells} onChange={x => put({ cells: x })} />{problem('cells')}
              <button type="button" role="switch" aria-checked={f.cool} onClick={() => put({ cool: !f.cool })} className="flex h-10 items-center justify-between px-1 text-[14px]">
                {L('Есть холод', 'Салқындатқышы бар', 'Cooled')}
                <span className={`h-6 w-10 rounded-full p-0.5 transition-colors ${f.cool ? 'bg-brand' : 'bg-[#C4C6CC]'}`}><span className={`block size-5 rounded-full bg-white shadow transition-transform ${f.cool ? 'translate-x-4' : ''}`} /></span>
              </button>
            </div>
          </Card>
          <Card title={L('Районы', 'Аудандар', 'Districts')}>
            <div className="flex flex-wrap gap-2 pb-2 pt-1">
              {dirOptions('districts').map(([a, t]) => {
                const on = f.areas.includes(a)
                return <button key={a} type="button" aria-pressed={on} onClick={() => put({ areas: on ? f.areas.filter(x => x !== a) : [...f.areas, a] })} className={`h-9 rounded-[10px] border px-3 text-[14px] ${on ? 'border-brand bg-brand-050 font-medium text-brand' : 'border-line hover:border-[#C4C6CC]'}`}>{t}</button>
              })}
            </div>
            {problem('areas')}
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card title={L('Доставщик', 'Курьер', 'Courier')}>
            <RadioList label={L('Доставщик', 'Курьер', 'Courier')} value={f.courier || 'none'} onPick={x => put({ courier: x === 'none' ? '' : x })} items={[
              ...SM.couriers().filter((c: any) => !c.off).map((c: any) => {
                const other = vanOfCourier(c.id), taken = !!other && other.id !== id, locked = taken && ['out', 'back', 'load'].includes(vanState(other))
                return { id: c.id, title: SM.nm(c.name), disabled: (out && c.id !== v?.courier) || locked, sub: taken ? `${L('Сейчас на', 'Қазір', 'Now drives')} ${other.plate}` : c.phone }
              }),
              { id: 'none', title: L('Без доставщика', 'Курьерсіз', 'No courier'), disabled: busy },
            ]} />
          </Card>
          <Card title={L('Состояние', 'Жағдайы', 'Condition')}>
            <RadioList label={L('Состояние', 'Жағдайы', 'Condition')} value={f.repair ? 'repair' : 'ok'} onPick={x => put({ repair: x === 'repair' })} items={[
              { id: 'ok', title: L('Работает', 'Жұмыс істейді', 'In use') }, { id: 'repair', title: L('В ремонте', 'Жөндеуде', 'In repair'), disabled: busy }]} />
          </Card>
          {busy && <p className="px-1 text-[13px] text-muted">{out ? L('Машина в пути: доставщика и состояние можно изменить, когда она вернётся на склад.', 'Көлік жолда: курьер мен жағдайын қоймаға оралғанда өзгертуге болады.', 'The van is on the way: the courier and condition can be changed once it is back.')
            : L('В машине есть заказы, поэтому ей нужен доставщик.', 'Көлікте тапсырыстар бар, сондықтан курьер керек.', 'There are orders in the van, so it needs a courier.')}</p>}
        </div>
      </div>
      {asking && (
        <Dialog title={L('Удалить машину?', 'Көлікті жою керек пе?', 'Delete the van?')} onClose={() => setAsking(false)}
          footer={<><Btn onClick={() => setAsking(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { nav('/admin/vehicles', { replace: true }); deleteVan(id!); toast(L('Машина удалена', 'Көлік жойылды', 'Van deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <p className="text-[15px]">{v?.plate}, {v?.model}</p>
        </Dialog>
      )}
    </div>
  )
}
