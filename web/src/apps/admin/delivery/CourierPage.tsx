import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { toast } from '../../../ui/Toast'
import { cashShift } from '../../agent/courierData'
import { can, canSee } from '../access'
import { AccountCard, IssuedDialog, useAccount, type Issued } from '../ui/AccountCard'
import { DateField } from '../ui/DateField'
import { Btn, Card, Info, PageHead, ReadOnly, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { bossOf, canLead, staff } from '../../../sm/staff'
import { accountText } from './Couriers'
import { courierById, digits, phoneInput, phoneTaken, runOf, saveCourier, vanLocked, whyKeep } from './deliveryData'
import { courierName, vanOfCourier, vans, whOfVan } from './loadData'

/** /admin/couriers/new and /admin/couriers/:id — a courier's account. */
export function CourierPage() {
  const { id } = useParams()
  return id && !courierById(id) ? <Navigate to="/admin/couriers" replace /> : <Form key={id ?? 'new'} id={id} />
}

function Form({ id }: { id?: string }) {
  const SM = useSM()
  const back = useBack('/admin/couriers')
  const c = id ? courierById(id) : undefined, mine = id ? vanOfCourier(id) : undefined
  const [f, setF] = useState({ name: c ? SM.nm(c.name) as string : '', phone: c?.phone ?? '', since: c?.since ?? SM.TODAY as string, off: !!c?.off, boss: bossOf(c ?? {}, 'logist')?.id ?? '', van: mine?.id ?? '' })
  const [tried, setTried] = useState(false)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const acc = useAccount(id, f.name), [issued, setIssued] = useState<Issued | null>(null)
  const keep = id && !c?.off ? whyKeep(id) : '', locked = vanLocked(mine)
  const err = {
    name: f.name.trim().length < 2 ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : '',
    phone: digits(f.phone).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : phoneTaken(f.phone, id) ? L('Этот номер уже занят', 'Бұл нөмір бос емес', 'This number is already used') : '',
  }
  const save = () => {
    setTried(true)
    if (acc.bad || err.name || err.phone) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    // the name stays as it was unless it is edited
    const give = acc.save(saveCourier({ id, name: c && f.name.trim() === SM.nm(c.name) ? c.name : f.name.trim(), phone: f.phone, since: f.since, off: f.off, boss: f.boss }, f.van))
    savedToast(); setTried(false)
    if (give) setIssued(give)
    else if (!id) back()
  }
  const edit = can('couriers', id ? 'edit' : 'create')
  const problem = (k: keyof typeof err) => tried && err[k] ? <p role="alert" className="-mt-1 px-1 text-[13px] text-[#D92D20]">{err[k]}</p> : null
  const run = c && runOf(c), cash = id ? cashShift(id) : null
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={c ? SM.nm(c.name) : L('Новый доставщик', 'Жаңа курьер', 'New courier')} aside={c && <span className={`text-[15px] font-semibold ${c.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(c.off)}</span>}
        actions={edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <ReadOnly on={!edit}><div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Данные', 'Деректер', 'Details')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <TextField autoFocus={!id} label={L('Имя и фамилия', 'Аты-жөні', 'Full name')} value={f.name} onChange={v => put({ name: v })} />{problem('name')}
              <TextField label={L('Телефон', 'Телефон', 'Phone')} value={f.phone} onChange={v => put({ phone: phoneInput(v) })} placeholder="+7 700 000 00 00" />{problem('phone')}
              <DateField label={L('Работает с', 'Жұмыс бастады', 'Since')} value={f.since} max={SM.TODAY} onChange={v => put({ since: v })} />
              <SelectField label={L('Руководитель', 'Басшы', 'Manager')} value={f.boss} options={staff().filter(x => canLead(x, 'logist') || x.id === f.boss).map((x): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => put({ boss: v })} />
            </div>
          </Card>
          <Card title={L('Статус', 'Күйі', 'Status')}>
            <RadioList label={L('Статус', 'Күйі', 'Status')} value={f.off ? 'off' : 'on'} onPick={v => put({ off: v === 'off' })} items={[
              { id: 'on', title: accountText() },
              { id: 'off', title: accountText(true), disabled: !!keep, sub: keep ? `${L('Нельзя отключить:', 'Өшіруге болмайды:', 'Can’t be turned off:')} ${keep}` : L('Не сможет войти в приложение, машина освободится', 'Қосымшаға кіре алмайды, көлік босайды', 'Can’t sign in; the van becomes free') }]} />
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <AccountCard app acc={acc} tried={tried} />
          {!f.off && (
            <Card title={L('Машина', 'Көлік', 'Van')}>
              <RadioList label={L('Машина', 'Көлік', 'Van')} value={f.van || 'none'} onPick={v => put({ van: v === 'none' ? '' : v })} items={[
                ...vans().map(v => {
                  const other = v.courier && v.courier !== id
                  return { id: v.id, title: v.plate, disabled: v.id !== mine?.id && (locked || vanLocked(v)), sub: [v.model, whName(whOfVan(v)), other && courierName(v)].filter(Boolean).join(' · ') }
                }),
                { id: 'none', title: L('Без машины', 'Көліксіз', 'No van'), disabled: locked }]} />
              {locked && <p className="pt-1 text-[13px] text-muted">{L('Машина загружена или в пути, сменить её пока нельзя.', 'Көлік тиелген немесе жолда, әзірге ауыстыруға болмайды.', 'The van is loaded or on the way and can’t be changed now.')}</p>}
            </Card>
          )}
          {run && cash && (run.total > 0 || cash.total > 0) && (
            <Card title={L('Сегодня', 'Бүгін', 'Today')}>
              <Info k={L('Доставлено', 'Жеткізілді', 'Delivered')}>{run.total > 0 && <Link to={`/admin/deliveries/${id}`} className="text-brand hover:underline">{run.done} {L('из', '/', 'of')} {run.total}</Link>}</Info>
              <Info k={L('Наличные на руках', 'Қолдағы қолма-қол ақша', 'Cash on hand')}>{canSee('cash') ? <Link to={`/admin/cash/${id}`} className="text-brand hover:underline">{SM.money(cash.hand)}</Link> : SM.money(cash.hand)}</Info>
              <Info k={L('Возврат, уп.', 'Қайтару, қап.', 'Returns, packs')}>{run.returns > 0 && <Link to={`/admin/returns?courier=${id}`} className="text-brand hover:underline">{run.returns}</Link>}</Info>
            </Card>
          )}
        </div>
      </div></ReadOnly>
      {issued && <IssuedDialog app data={issued} name={f.name.trim()} onClose={() => { setIssued(null); if (!id) back() }} />}
    </div>
  )
}
