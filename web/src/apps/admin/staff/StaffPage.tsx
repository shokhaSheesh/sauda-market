import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { staffById, type RoleId } from '../../../sm/staff'
import { openWhs, whName } from '../../../sm/warehouses'
import { toast } from '../../../ui/Toast'
import { meId, ROLES, roleName } from '../access'
import { Problem } from '../catalog/SkuFields'
import { accountText } from '../delivery/Couriers'
import { digits, phoneInput, phoneTaken } from '../delivery/deliveryData'
import { DateField } from '../ui/DateField'
import { Btn, Card, PageHead, useBack } from '../ui/Page'
import { PickList } from '../ui/PickList'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { heirs, keepsAdmin, lostTeams, saveStaff, teamOf } from './staffData'

/** /admin/staff/new and /admin/staff/:id — a person who works in the panel. */
export function StaffPage() {
  const { id } = useParams()
  return id && !staffById(id) ? <Navigate to="/admin/staff" replace /> : <Form key={id ?? 'new'} id={id} />
}

function Form({ id }: { id?: string }) {
  const SM = useSM(), back = useBack('/admin/staff'), s = staffById(id)
  const [f, setF] = useState({ name: s ? SM.nm(s.name) as string : '', phone: s?.phone ?? '', since: s?.since ?? SM.TODAY as string, roles: s?.roles ?? [] as RoleId[], wh: s?.wh ?? '', off: !!s?.off, heir: '' })
  const [tried, setTried] = useState(false)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const keep = !!id && keepsAdmin(id)
  // only those who work with goods are tied to a warehouse
  const tied = !f.roles.includes('admin') && f.roles.some(r => r === 'store' || r === 'logist')
  const next = { id: id ?? '', name: s && f.name.trim() === SM.nm(s.name) ? s.name : f.name.trim(), phone: f.phone, since: f.since, roles: ROLES.filter(r => f.roles.includes(r)), wh: tied && f.wh ? f.wh : undefined, off: f.off || undefined }
  const lost = id ? lostTeams(id, next) : [], can = lost.length ? heirs(id!, lost) : [], team = id ? teamOf(id) : { agents: [], logist: [] }
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
  const err = {
    name: f.name.trim().length < 2 ? need : '',
    phone: digits(f.phone).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : phoneTaken(f.phone, id) ? L('Этот номер уже занят', 'Бұл нөмір бос емес', 'This number is already used') : '',
    roles: !f.roles.length ? L('Выберите роль', 'Рөлді таңдаңыз', 'Choose a role') : keep && !f.roles.includes('admin') ? (id === meId() ? L('Нельзя снять роль админа с себя', 'Өзіңізден әкімші рөлін алуға болмайды', 'You can’t take the admin role from yourself') : L('Это единственный админ', 'Бұл жалғыз әкімші', 'This is the only admin')) : '',
    heir: lost.length && !can.some(x => x.id === f.heir) ? L('Выберите, кому передать команду', 'Команданы кімге беретініңізді таңдаңыз', 'Choose who takes the team') : '',
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    saveStaff({ ...next, id }, lost, f.heir)
    savedToast()
    if (id) { put({ heir: '' }); setTried(false) } else back()
  }
  const people = [...team.agents.map(a => ({ id: a.id, name: a.name, to: `/admin/agents/${a.id}`, role: L('Агент', 'Агент', 'Agent') })), ...team.logist.map(c => ({ id: c.id, name: c.name, to: `/admin/couriers/${c.id}`, role: L('Доставщик', 'Курьер', 'Courier') }))]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={s ? SM.nm(s.name) : L('Новый сотрудник', 'Жаңа қызметкер', 'New person')} aside={s && <span className={`text-[15px] font-semibold ${s.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(s.off)}</span>}
        actions={<Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Данные', 'Деректер', 'Details')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <div><TextField autoFocus={!id} label={L('Имя и фамилия', 'Аты-жөні', 'Full name')} value={f.name} onChange={v => put({ name: v })} /><Problem>{tried && err.name}</Problem></div>
              <div><TextField label={L('Телефон', 'Телефон', 'Phone')} value={f.phone} onChange={v => put({ phone: phoneInput(v) })} placeholder="+7 700 000 00 00" /><Problem>{tried && err.phone}</Problem></div>
              <DateField label={L('Работает с', 'Жұмыс бастады', 'Since')} value={f.since} max={SM.TODAY} onChange={v => put({ since: v })} />
            </div>
          </Card>
          <Card title={L('Роль', 'Рөлі', 'Role')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <div><PickList title={L('Роли', 'Рөлдер', 'Roles')} items={ROLES.map(r => ({ id: r, title: roleName(r) }))} value={f.roles} onChange={roles => put({ roles: roles as RoleId[] })} bad={tried && !!err.roles} /><Problem>{tried && err.roles}</Problem></div>
              {tied && <SelectField label={L('Склад', 'Қойма', 'Warehouse')} value={f.wh} options={[['', L('Все склады', 'Барлық қоймалар', 'All warehouses')], ...openWhs().map((w): [string, string] => [w.id, whName(w.id)])]} onPick={wh => put({ wh })} />}
              <Link to="/admin/staff/roles" className="px-1 text-[14px] font-medium text-brand hover:underline">{L('Что видит каждая роль', 'Әр рөл нені көреді', 'What each role sees')}</Link>
            </div>
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card title={L('Статус', 'Күйі', 'Status')}>
            <RadioList label={L('Статус', 'Күйі', 'Status')} value={f.off ? 'off' : 'on'} onPick={v => put({ off: v === 'off' })} items={[
              { id: 'on', title: accountText() },
              { id: 'off', title: accountText(true), disabled: id === meId() || keep, sub: id === meId() ? L('Нельзя отключить себя', 'Өзіңізді өшіруге болмайды', 'You can’t turn yourself off') : keep ? L('Это единственный админ', 'Бұл жалғыз әкімші', 'This is the only admin') : L('Не сможет войти в панель', 'Панельге кіре алмайды', 'Can’t sign in to the panel') }]} />
          </Card>
          {people.length > 0 && (
            <Card title={L('Команда', 'Команда', 'Team')}>
              {lost.length > 0 && <div className="mb-3"><SelectField label={L('Передать команду', 'Команданы беру', 'Hand the team to')} value={f.heir} options={can.map((x): [string, string] => [x.id, SM.nm(x.name)])} onPick={heir => put({ heir })} bad={tried && !!err.heir} /><Problem>{tried && err.heir}</Problem></div>}
              {people.map(p => <div key={p.to} className="flex justify-between gap-4 border-b border-line py-2 text-[14px] last:border-b-0"><Link to={p.to} className="font-medium hover:text-brand">{SM.nm(p.name)}</Link><span className="text-muted">{p.role}</span></div>)}
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
