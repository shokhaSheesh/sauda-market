import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { EXTRAS, isSystem, roleById, roles, type Extra, type Rights } from '../../../sm/roles'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { can, canSee, mayGive, roleName } from '../access'
import { same } from '../catalog/catalogData'
import { Problem } from '../catalog/SkuFields'
import { accountText } from '../delivery/Couriers'
import { ExcelBtn } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { Tick } from '../ui/PickList'
import { savedToast } from '../ui/QtyInput'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { RightsTable } from './RightsTable'
import { deleteRole, extraName, leadersLost, peopleOf, rightsSheet, saveRole } from './roleData'
import { kindText } from './RoleList'

/** /admin/roles/new and /admin/roles/:id */
export function RolePage() {
  const { id } = useParams()
  return id && !roleById(id) ? <Navigate to="/admin/roles" replace /> : <Form key={id ?? 'new'} id={id} />
}

function Form({ id }: { id?: string }) {
  const SM = useSM(), nav = useNavigate(), back = useBack('/admin/roles'), was = roleById(id), sys = !!id && isSystem(id)
  const [name, setName] = useState(was?.name ?? ''), [pages, setPages] = useState<Rights>(was?.pages ?? {}), [extra, setExtra] = useState<Extra[]>(was?.extra ?? []), [from, setFrom] = useState('')
  const [tried, setTried] = useState(false), [ask, setAsk] = useState(false)
  // the admin role always has everything, so that nobody locks the office out of its own panel
  const own = !was || mayGive(was), edit = can('roles', id ? 'edit' : 'create') && id !== 'admin' && own
  const next = { id: id ?? '', name: sys ? undefined : name.trim(), pages, extra: EXTRAS.filter(x => extra.includes(x)) }
  const people = id ? peopleOf(id) : [], lost = id ? leadersLost(next) : []
  const err = {
    name: sys ? '' : !name.trim() ? L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in') : roles().some(r => r.id !== id && same(roleName(r.id), name)) ? L('Такая роль уже есть', 'Мұндай рөл бар', 'This role already exists') : '',
    pages: !Object.keys(pages).length ? L('Отметьте хотя бы один раздел', 'Кемінде бір бөлімді белгілеңіз', 'Tick at least one section') : lost.length ? `${L('Сначала передайте команду другому руководителю:', 'Алдымен команданы басқа басшыға беріңіз:', 'First hand the team to another manager:')} ${lost.map(s => SM.nm(s.name)).join(', ')}` : '',
  }
  const save = () => {
    setTried(true)
    if (err.name || err.pages) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    saveRole({ ...next, id }); savedToast(); setTried(false)
    if (!id) back()
  }
  const title = was ? roleName(was.id) : L('Новая роль', 'Жаңа рөл', 'New role')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={title} aside={was && <span className="text-[15px] font-semibold text-muted">{kindText(was.id)}</span>}
        actions={<>
          {was && <ExcelBtn doc={() => ({ name: `${L('Роль', 'Рөл', 'Role')} ${title}`, sheets: [rightsSheet([was], () => title)] })} />}
          {was && !sys && own && !people.length && can('roles', 'delete') && <Btn className="text-[#D92D20]" onClick={() => setAsk(true)}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          {edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      {id === 'admin' && <p className="text-[14px] text-muted">{L('У админа всегда полный доступ, изменить его нельзя.', 'Әкімшінің қолжетімділігі әрқашан толық, оны өзгертуге болмайды.', 'The admin always has full access; it can’t be changed.')}</p>}
      {was && id !== 'admin' && !own && <p className="text-[14px] text-muted">{L('У этой роли больше прав, чем у вас: изменить её может админ.', 'Бұл рөлдің құқығы сіздікінен көп: оны әкімші өзгерте алады.', 'This role has more rights than you do: the admin can change it.')}</p>}
      <div className="grid grid-cols-2 items-start gap-4">
        {!sys && <Card title={L('Роль', 'Рөл', 'Role')}>
          <div className="flex flex-col gap-2.5 pt-1">
            {edit ? <div><TextField autoFocus={!id} label={L('Название', 'Атауы', 'Name')} value={name} onChange={setName} onEnter={save} /><Problem>{tried && err.name}</Problem></div> : <Info k={L('Название', 'Атауы', 'Name')}>{name}</Info>}
            {!id && <SelectField label={L('Взять доступ из роли', 'Қолжетімділікті рөлден алу', 'Copy access from')} value={from} options={roles().filter(mayGive).map((r): [string, string] => [r.id, roleName(r.id)])} onPick={v => { const r = roleById(v)!; setFrom(v); setPages(r.pages); setExtra(r.extra) }} />}
          </div>
        </Card>}
        <Card title={L('Деньги', 'Ақша', 'Money')}>
          {EXTRAS.map(x => { const forced = x === 'sales' && extra.includes('income'), on = forced || extra.includes(x); return (
            <button key={x} type="button" role="checkbox" aria-checked={on} disabled={!edit || forced} onClick={() => setExtra(on ? extra.filter(y => y !== x) : [...extra, x])}
              className="-mx-2 flex min-h-10 w-[calc(100%+16px)] items-center gap-2.5 rounded-lg px-2 text-left text-[14px] enabled:hover:bg-canvas disabled:cursor-default disabled:opacity-50"><Tick on={on} />{extraName(x)}</button>
          ) })}
        </Card>
        {people.length > 0 && <Card title={L('Сотрудники', 'Қызметкерлер', 'People')}>
          {people.map(s => <Info key={s.id} k={accountText(s.off)}>{canSee('staff') ? <Link to={`/admin/staff/${s.id}`} className="font-medium hover:text-brand">{SM.nm(s.name)}</Link> : SM.nm(s.name)}</Info>)}
          {!sys && <p className="mt-2 text-[13px] text-muted">{L('Чтобы удалить роль, сначала смените её у этих сотрудников.', 'Рөлді жою үшін алдымен осы қызметкерлердің рөлін ауыстырыңыз.', 'To delete the role, first give these people another one.')}</p>}
        </Card>}
      </div>
      <Problem>{tried && err.pages}</Problem>
      <RightsTable value={pages} onChange={setPages} off={!edit} />
      {ask && was && (
        <Dialog title={L('Удалить роль?', 'Рөлді жою керек пе?', 'Delete the role?')} onClose={() => setAsk(false)}
          footer={<><Btn onClick={() => setAsk(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { nav('/admin/roles', { replace: true }); deleteRole(was.id); toast(L('Роль удалена', 'Рөл жойылды', 'Role deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <p className="text-[15px]">{title}</p>
        </Dialog>
      )}
    </div>
  )
}
