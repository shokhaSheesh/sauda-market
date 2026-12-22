import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { team, memberById, addMember, editMember, removeMember, type Member, type Role } from './team'

/** Roles the owner can give. Each one line on what the person can do. */
const ROLES: { id: Exclude<Role, 'owner'>; ic: string; n: () => string; d: () => string }[] = [
  { id: 'buyer', ic: 'cart', n: () => L('Закупщик', 'Сатып алушы', 'Buyer'), d: () => L('Делает заказы', 'Тапсырыс береді', 'Places orders') },
  { id: 'accountant', ic: 'wallet', n: () => L('Бухгалтер', 'Бухгалтер', 'Accountant'), d: () => L('Оплачивает счета', 'Шоттарды төлейді', 'Pays invoices') },
  { id: 'viewer', ic: 'eye', n: () => L('Просмотр', 'Қарау', 'Viewer'), d: () => L('Только смотрит', 'Тек қарайды', 'View only') },
]
export const staffRole = (r: Role) => r === 'owner' ? L('Владелец', 'Иесі', 'Owner') : ROLES.find(x => x.id === r)!.n()

const initials = (name: string) => name.split(' ').map(x => x[0]).join('').slice(0, 2)

/** +7 701 234 56 78 from any typed digits. */
const digitsOf = (v: string) => v.replace(/\D/g, '').replace(/^7(?=\d{10})/, '').slice(0, 10)
const fmtPhone = (d: string) => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(' ')

/** /shop/staff: who can use the shop's account. The owner is fixed; others have «⋯» → edit / delete. */
export function Staff({ onBack, onAdd, onEdit }: { onBack: () => void; onAdd: () => void; onEdit: (id: string) => void }) {
  const SM = useSM()
  const [menu, setMenu] = useState<Member | null>(null)
  const [del, setDel] = useState<Member | null>(null)
  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Сотрудники', 'Қызметкерлер', 'Staff')} onBack={onBack} />

      <div className="mx-4 mt-3 overflow-hidden rounded-2xl bg-white">
        {team().map((m, i) => (
          <div key={m.id} className={`flex items-center gap-3 py-3 pl-4 ${m.role === 'owner' ? 'pr-4' : ''} ${i ? 'border-t border-line' : ''}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-full text-[15px] font-bold ${m.invited ? 'bg-canvas text-muted' : 'bg-brand-050 text-brand'}`}>
              {initials(SM.nm(m.name))}
            </span>
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[15px] font-semibold">{SM.nm(m.name)}</b>
              {m.invited
                ? <span className="flex items-center gap-1 text-[13px] font-medium text-[#B26A00]"><Icon name="clock" size={13} stroke={2} />{L('Приглашение отправлено', 'Шақыру жіберілді', 'Invite sent')}</span>
                : <span className="block truncate text-[13px] text-muted">{staffRole(m.role)} · {m.phone}</span>}
            </span>
            {m.role === 'owner'
              ? <Icon name="crown" size={18} className="text-[#B8860B]" />
              : <button onClick={() => setMenu(m)} aria-label={L('Ещё', 'Тағы', 'More')}
                  className="mx-1.5 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-canvas"><Icon name="more" size={20} /></button>}
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 z-10 mt-auto border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
        <Button onClick={onAdd}><Icon name="plus" size={18} stroke={2.2} />{L('Добавить сотрудника', 'Қызметкер қосу', 'Add staff')}</Button>
      </div>

      {menu && (
        <Sheet title={SM.nm(menu.name)} onClose={() => setMenu(null)}>
          <div className="pb-6">
            <button onClick={() => { const id = menu.id; setMenu(null); onEdit(id) }}
              className="flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left">
              <Icon name="edit" size={20} /><span className="text-[15px]">{L('Изменить', 'Өзгерту', 'Edit')}</span>
            </button>
            <button onClick={() => { setDel(menu); setMenu(null) }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[#FF3B30]">
              <Icon name="trash" size={20} /><span className="text-[15px]">{L('Удалить', 'Жою', 'Remove')}</span>
            </button>
          </div>
        </Sheet>
      )}

      {del && (
        <Sheet title={L('Удалить сотрудника?', 'Қызметкерді жою керек пе?', 'Remove this person?')} onClose={() => setDel(null)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setDel(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30]" onClick={() => { removeMember(del.id); setDel(null); toast(L('Доступ закрыт', 'Қолжетімділік жабылды', 'Access removed')) }}>{L('Удалить', 'Жою', 'Remove')}</Button>
          </div>}>
          <div className="flex items-center gap-3 px-4 pb-2">
            <span className="grid size-11 place-items-center rounded-full bg-brand-050 text-[15px] font-bold text-brand">{initials(SM.nm(del.name))}</span>
            <span className="min-w-0"><b className="block truncate text-[15px] font-semibold">{SM.nm(del.name)}</b><span className="block text-[13px] text-muted">{staffRole(del.role)}</span></span>
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** /shop/staff/new and /shop/staff/:id/edit: name, phone, role. A new person gets an SMS invite. */
export function StaffForm({ id, onBack, onDone }: { id?: string; onBack: () => void; onDone: () => void }) {
  const SM = useSM()
  const old = id ? memberById(id) : undefined
  const [name, setName] = useState(old ? SM.nm(old.name) : '')
  const [phone, setPhone] = useState(old ? digitsOf(old.phone) : '')
  const [role, setRole] = useState<Exclude<Role, 'owner'>>(old && old.role !== 'owner' ? old.role : 'buyer')
  const [pick, setPick] = useState(false)
  const cur = ROLES.find(r => r.id === role)!
  const ok = name.trim().length > 1 && phone.length === 10

  const save = () => {
    if (!ok) return
    const p = '+7 ' + fmtPhone(phone)
    if (old) { editMember(old.id, name.trim(), p, role); toast(L('Сохранено', 'Сақталды', 'Saved')) }
    else { addMember(name.trim(), p, role); toast(L('Отправили SMS-приглашение', 'SMS-шақыру жіберілді', 'SMS invite sent')) }
    onDone()
  }

  const label = 'mt-4 block text-[13px] text-muted'
  const field = 'block w-full bg-transparent py-3.5 text-[16px] text-ink outline-none placeholder:text-[#A5A7AD]'
  return (
    <div className="flex min-h-full flex-col bg-white">
      <ScreenHeader title={old ? L('Сотрудник', 'Қызметкер', 'Staff member') : L('Новый сотрудник', 'Жаңа қызметкер', 'New staff member')} onBack={onBack} />

      <form onSubmit={e => { e.preventDefault(); save() }} className="flex flex-1 flex-col">
        <div className="px-4 pt-1">
          <label className={label}>{L('Имя', 'Аты', 'Name')}
            <span className="mt-1.5 block rounded-xl bg-canvas px-4 focus-within:ring-2 focus-within:ring-brand/30">
              <input autoFocus={!old} value={name} onChange={e => setName(e.target.value)} maxLength={40}
                placeholder={L('Имя и фамилия', 'Аты-жөні', 'Full name')} className={field} />
            </span>
          </label>
          <label className={label}>{L('Телефон', 'Телефон', 'Phone')}
            <span className="mt-1.5 flex items-center gap-2 rounded-xl bg-canvas px-4 focus-within:ring-2 focus-within:ring-brand/30">
              <span className="text-[16px] text-ink">+7</span>
              <input type="tel" inputMode="numeric" value={fmtPhone(phone)} onChange={e => setPhone(digitsOf(e.target.value))}
                placeholder="700 000 00 00" className={field} />
            </span>
          </label>

          <span className={label}>{L('Роль', 'Рөлі', 'Role')}</span>
          <button type="button" onClick={() => setPick(true)}
            className="mt-1.5 flex w-full items-center gap-3 rounded-xl bg-canvas px-4 py-3.5 text-left">
            <span className="flex-1 text-[16px] text-ink">{cur.n()}</span>
            <Icon name="chev-d" size={18} className="text-muted" />
          </button>
        </div>

        <div className="sticky bottom-0 z-10 mt-auto bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button type="submit" disabled={!ok}>{old ? L('Сохранить', 'Сақтау', 'Save') : L('Пригласить', 'Шақыру', 'Invite')}</Button>
        </div>
      </form>

      {pick && (
        <Sheet title={L('Роль', 'Рөлі', 'Role')} onClose={() => setPick(false)}>
          <div className="pb-6">
            {ROLES.map(r => {
              const on = r.id === role
              return (
                <button key={r.id} type="button" onClick={() => { setRole(r.id); setPick(false) }}
                  className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-b-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas"><Icon name={r.ic} size={20} /></span>
                  <span className="min-w-0 flex-1"><b className="block text-[15px] font-semibold">{r.n()}</b><span className="block text-[13px] text-muted">{r.d()}</span></span>
                  <span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand' : 'border-line'}`}>{on && <span className="size-2.5 rounded-full bg-brand" />}</span>
                </button>
              )
            })}
          </div>
        </Sheet>
      )}
    </div>
  )
}
