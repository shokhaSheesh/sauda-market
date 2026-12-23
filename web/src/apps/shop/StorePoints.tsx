import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { Sheet } from '../../ui/Sheet'
import { Select } from '../../ui/Select'
import { dirOptions } from '../../sm/directories'
import { allPoints, areaOf, curPoint, setPoint, addPoint, editPoint, pointById, canDelete, deletePoint, type StorePoint } from './storePoint'

/** A small drawn map tile with a pin: streets vary per point so tiles don't look identical. */
function MapThumb({ seed, size = 56, muted }: { seed: string; size?: number; muted?: boolean }) {
  const n = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0)
  const a = 8 + (n % 14), b = 30 + (n % 11), c = 14 + ((n * 7) % 20)
  return (
    <svg viewBox="0 0 56 56" width={size} height={size} className="shrink-0 rounded-xl" aria-hidden="true">
      <rect width="56" height="56" fill={muted ? '#F2F3F5' : '#EAF1FF'} />
      <rect x={b - 6} y="4" width="16" height="12" rx="2" fill={muted ? '#E6E8EC' : '#D6F0DF'} />
      <path d={`M0 ${a + 10}H56M0 ${b + 12}H56M${c} 0V56M${b + 8} 0V56`} stroke="#fff" strokeWidth="5" />
      <path d={`M0 ${a + 10}H56M${c} 0V56`} stroke={muted ? '#E6E8EC' : '#D5E2FB'} strokeWidth="1" />
      <g transform="translate(28 30)">
        <ellipse cx="0" cy="9" rx="5" ry="1.8" fill="#000" opacity=".12" />
        <path d="M0 9s-7-6.2-7-11.5a7 7 0 0 1 14 0C7 2.8 0 9 0 9Z" fill={muted ? '#A5A7AD' : '#1D5BE8'} />
        <circle cx="0" cy="-2.5" r="2.6" fill="#fff" />
      </g>
    </svg>
  )
}

/** /shop/point: the shop's store points. Tap a row to deliver there; «⋯» opens edit / delete.
 *  New points and changed addresses go to the agent for a check. */
export function StorePoints({ onBack, onAdd, onEdit }: { onBack: () => void; onAdd: () => void; onEdit: (id: string) => void }) {
  const SM = useSM()
  const cur = curPoint()
  const [menu, setMenu] = useState<StorePoint | null>(null)
  const [del, setDel] = useState<StorePoint | null>(null)
  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Точки доставки', 'Жеткізу нүктелері', 'Delivery points')} onBack={onBack} />

      <div className="mx-4 mt-3 overflow-hidden rounded-2xl bg-white">
        {allPoints().map((p, i) => {
          const on = p.id === cur.id
          return (
            <div key={p.id} className={`flex items-center ${i ? 'border-t border-line' : ''}`}>
              <button disabled={p.pending}
                onClick={() => { if (!on) { setPoint(p.id); toast(L('Доставим сюда', 'Осында жеткіземіз', 'We\'ll deliver here')) } }}
                className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left">
                <MapThumb seed={p.id} muted={p.pending} />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px] font-semibold">{SM.tx(p)}</b>
                  {p.pending
                    ? <span className="flex items-center gap-1 text-[13px] font-medium text-[#B26A00]"><Icon name="clock" size={13} stroke={2} />{L('На проверке', 'Тексерілуде', 'Agent is checking')}</span>
                    : <span className="block truncate text-[13px] text-muted">{SM.nm(p.addr)}</span>}
                </span>
                {!p.pending && (
                  <span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand' : 'border-line'}`}>
                    {on && <span className="size-2.5 rounded-full bg-brand" />}
                  </span>
                )}
              </button>
              <button onClick={() => setMenu(p)} aria-label={L('Ещё', 'Тағы', 'More')}
                className="mx-1.5 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-canvas">
                <Icon name="more" size={20} />
              </button>
            </div>
          )
        })}
      </div>

      <div className="sticky bottom-0 z-10 mt-auto border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
        <Button onClick={onAdd}><Icon name="plus" size={18} stroke={2.2} />{L('Добавить точку', 'Нүкте қосу', 'Add point')}</Button>
      </div>

      {menu && (
        <Sheet title={SM.tx(menu)} onClose={() => setMenu(null)}>
          <div className="pb-6">
            <button onClick={() => { const id = menu.id; setMenu(null); onEdit(id) }}
              className="flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left">
              <Icon name="edit" size={20} /><span className="text-[15px]">{L('Изменить', 'Өзгерту', 'Edit')}</span>
            </button>
            <button disabled={!canDelete(menu.id)} onClick={() => { setDel(menu); setMenu(null) }}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[#FF3B30] disabled:text-[#A5A7AD]">
              <Icon name="trash" size={20} /><span className="text-[15px]">{L('Удалить', 'Жою', 'Delete')}</span>
            </button>
          </div>
        </Sheet>
      )}

      {del && (
        <Sheet title={L('Удалить точку?', 'Нүктені жою керек пе?', 'Delete this point?')} onClose={() => setDel(null)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setDel(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30]" onClick={() => { deletePoint(del.id); setDel(null); toast(L('Точка удалена', 'Нүкте жойылды', 'Point deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Button>
          </div>}>
          <div className="flex items-center gap-3 px-4 pb-2">
            <MapThumb seed={del.id} size={48} />
            <span className="min-w-0"><b className="block truncate text-[15px] font-semibold">{SM.tx(del)}</b><span className="block truncate text-[13px] text-muted">{SM.nm(del.addr)}</span></span>
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** /shop/point/new and /shop/point/:id/edit: name, address, note for the courier.
 *  A new point or a new address is checked by the agent before the first delivery. */
export function PointForm({ id, onBack, onDone }: { id?: string; onBack: () => void; onDone: () => void }) {
  const SM = useSM()
  const old = id ? pointById(id) : undefined
  const [name, setName] = useState(old ? SM.tx(old) : '')
  const [addr, setAddr] = useState(old?.addr ?? '')
  const [area, setArea] = useState(old ? areaOf(old) : '')
  const [note, setNote] = useState(old?.note ?? '')
  const ok = name.trim().length > 1 && addr.trim().length > 3 && !!area
  const moved = !old || old.addr !== addr.trim() || areaOf(old) !== area

  const save = () => {
    if (!ok) return
    if (old) {
      const m = editPoint(old.id, name.trim(), area, addr.trim(), note.trim())
      toast(m ? L('Проверим новый адрес и сообщим', 'Жаңа мекенжайды тексеріп, хабарлаймыз', 'We’ll check the new address and let you know') : L('Сохранено', 'Сақталды', 'Saved'))
    } else {
      addPoint(name.trim(), area, addr.trim(), note.trim())
      toast(L('Проверим точку и сообщим', 'Нүктені тексеріп, хабарлаймыз', 'We’ll check it and let you know'))
    }
    onDone()
  }

  const label = 'mt-4 block text-[13px] text-muted'
  const field = 'mt-1.5 block w-full rounded-xl bg-canvas px-4 py-3.5 text-[16px] text-ink outline-none placeholder:text-[#A5A7AD] focus:ring-2 focus:ring-brand/30'
  return (
    <div className="flex min-h-full flex-col bg-white">
      <ScreenHeader title={old ? L('Изменить точку', 'Нүктені өзгерту', 'Edit point') : L('Новая точка', 'Жаңа нүкте', 'New point')} onBack={onBack} />

      <form onSubmit={e => { e.preventDefault(); save() }} className="flex flex-1 flex-col">
        <div className="px-4 pt-3">
          {/* drawn map with a pin; a real map picker comes with the backend */}
          <div className="relative h-[140px] overflow-hidden rounded-2xl">
            <svg viewBox="0 0 340 140" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
              <rect width="340" height="140" fill="#EAF1FF" />
              <rect x="210" y="12" width="70" height="40" rx="6" fill="#D6F0DF" />
              <rect x="24" y="86" width="60" height="38" rx="6" fill="#D6F0DF" />
              <path d="M0 64H340M0 112H340M120 0V140M250 0V140M0 20L340 128" stroke="#fff" strokeWidth="10" />
            </svg>
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[85%] text-brand drop-shadow">
              <svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true"><path d="M17 41S2 27.5 2 16a15 15 0 0 1 30 0c0 11.5-15 25-15 25Z" fill="currentColor" /><circle cx="17" cy="16" r="5.5" fill="#fff" /></svg>
            </span>
          </div>

          <label className={label.replace('mt-4', 'mt-5')}>{L('Название', 'Атауы', 'Name')}
            <input autoFocus={!old} value={name} onChange={e => setName(e.target.value)} maxLength={40}
              placeholder={L('Береке — Самал', 'Береке — Самал', 'Bereke — Samal')} className={field} />
          </label>
          <div className="mt-4"><Select label={L('Район', 'Аудан', 'District')} value={area} options={dirOptions('districts', area)} onPick={setArea} /></div>
          <label className={label}>{L('Адрес', 'Мекенжай', 'Address')}
            <input value={addr} onChange={e => setAddr(e.target.value)} maxLength={80}
              placeholder={L('Улица, дом', 'Көше, үй', 'Street, building')} className={field} />
          </label>
          <label className={label}>{L('Для курьера', 'Курьерге', 'For the courier')}
            <input value={note} onChange={e => setNote(e.target.value)} maxLength={80}
              placeholder={L('Вход со двора', 'Кіреберіс аулада', 'Entrance from the yard')} className={field} />
          </label>
        </div>

        <div className="sticky bottom-0 z-10 mt-auto bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button type="submit" disabled={!ok}>
            {moved ? L('Отправить на проверку', 'Тексеруге жіберу', 'Send for review') : L('Сохранить', 'Сақтау', 'Save')}
          </Button>
        </div>
      </form>
    </div>
  )
}

/** Bottom-sheet picker for the delivery point (Home header, checkout). Pending points are shown but locked. */
export function PointSheet({ value, onPick, onClose, onAdd }: { value: string; onPick: (id: string) => void; onClose: () => void; onAdd: () => void }) {
  const SM = useSM()
  return (
    <Sheet title={L('Точка доставки', 'Жеткізу нүктесі', 'Delivery point')} onClose={onClose}>
      <div className="pb-6">
        {allPoints().map(p => {
          const on = p.id === value
          return (
            <button key={p.id} disabled={p.pending} onClick={() => { onPick(p.id); onClose() }}
              className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left">
              <MapThumb seed={p.id} size={44} muted={p.pending} />
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[15px] font-semibold">{SM.tx(p)}</b>
                {p.pending
                  ? <span className="flex items-center gap-1 text-[13px] font-medium text-[#B26A00]"><Icon name="clock" size={13} stroke={2} />{L('На проверке', 'Тексерілуде', 'Agent is checking')}</span>
                  : <span className="block truncate text-[13px] text-muted">{SM.nm(p.addr)}</span>}
              </span>
              {!p.pending && (
                <span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand' : 'border-line'}`}>
                  {on && <span className="size-2.5 rounded-full bg-brand" />}
                </span>
              )}
            </button>
          )
        })}
        <button onClick={() => { onClose(); onAdd() }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-brand">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-050"><Icon name="plus" size={20} stroke={2.2} /></span>
          <span className="text-[15px] font-semibold">{L('Добавить точку', 'Нүкте қосу', 'Add point')}</span>
        </button>
      </div>
    </Sheet>
  )
}
