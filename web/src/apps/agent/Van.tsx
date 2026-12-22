import { useEffect, useState, type ReactNode } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { ProductThumb } from '../../ui/ProductThumb'
import { Sheet } from '../../ui/Sheet'
import { dirOptions } from '../../sm/directories'
import { ScreenHeader } from '../shop/ScreenHeader'
import { TAB_H } from '../shop/order'
import { unitN } from '../shop/units'
import { vanText, vehicle } from './role'
import { acceptReturns, backKey, handInReturns, returnsState, stops, vanCells, vanLoad, type Back } from './courierData'

/** /agent/courier/van: how full the van is, what lies in each cell, what goes back to the warehouse.
 *  Returns are handed to the storekeeper, who confirms them (demo: confirmed after 5 s). */
export function Van({ onOpen }: { onOpen: (id: string) => void }) {
  const SM = useSM()
  const v = vehicle(), kg = vanLoad(), cells = vanCells(), ret = returnsState()
  const route = stops()
  const [ask, setAsk] = useState(false)
  const waiting = ret.waiting?.tm
  useEffect(() => {
    if (!waiting) return
    const t = setTimeout(acceptReturns, 5000)
    return () => clearTimeout(t)
  }, [waiting])
  const kgText = L('кг', 'кг', 'kg')
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Машина', 'Көлік', 'Van')} />
      <div className="flex-1 pb-6">
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <b className="block text-[17px] font-semibold">{v.plate || vanText()}</b>
          <span className="block text-[13px] text-muted">{v.model}</span>
          <div className="mt-3 flex justify-between gap-3 text-[14px]">
            <span className="text-muted">{L('Загрузка', 'Жүктеме', 'Load')}</span>
            <b className="font-medium">{SM.num(kg)} / {SM.num(v.kg)} {kgText}</b>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (100 * kg) / (v.kg || 1))}%` }} /></div>
        </div>

        <Title>{L('Ячейки', 'Ұяшықтар', 'Cells')}</Title>
        <div className="mx-4 grid grid-cols-2 gap-2">
          {cells.map(({ n, o }) => {
            if (!o) return (
              <div key={n} className="flex h-[92px] flex-col justify-between rounded-2xl border border-dashed border-[#D5D7DC] p-3 text-muted">
                <b className="text-[15px] font-semibold tabular-nums">{n}</b><span className="text-[13px]">{L('Пусто', 'Бос', 'Empty')}</span>
              </div>
            )
            const done = o.status === 'delivered', stop = route.find(s => s.o.id === o.id)
            return (
              <button key={n} type="button" onClick={() => onOpen(o.id)} className="flex h-[92px] min-w-0 flex-col justify-between rounded-2xl bg-white p-3 text-left hover:bg-white/70">
                <span className="flex w-full items-center justify-between">
                  <b className={`text-[15px] font-semibold tabular-nums ${done ? 'text-muted' : 'text-brand'}`}>{n}</b>
                  {done && <Icon name="check" size={16} stroke={2.6} className="text-[#16A34A]" />}
                </span>
                <span className="block w-full">
                  <b className={`block truncate text-[14px] font-semibold ${done ? 'text-muted' : ''}`}>{SM.nm(SM.shop(o.shop).name)}</b>
                  <span className="block truncate text-[13px] text-muted">
                    {done ? L('Доставлено', 'Жеткізілді', 'Delivered') : stop && `${L('Остановка', 'Аялдама', 'Stop')} ${stop.n} · ${stop.eta}`}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {(ret.inVan.length > 0 || ret.checking.length > 0) && (
          <>
            <Title>{L('Вернуть на склад', 'Қоймаға қайтару', 'Take back to the warehouse')}</Title>
            <Card>
              {ret.checking.map(r => <ReturnRow key={backKey(r)} r={r} onOpen={onOpen} note={<span className="text-[#B45309]">{L('Кладовщик проверяет', 'Қоймашы тексеріп жатыр', 'The storekeeper is checking')}</span>} />)}
              {ret.inVan.map(r => <ReturnRow key={backKey(r)} r={r} onOpen={onOpen} />)}
            </Card>
          </>
        )}
        {ret.accepted.length > 0 && (
          <>
            <Title>{L('Сдано на склад', 'Қоймаға тапсырылды', 'Handed to the warehouse')}</Title>
            <Card>{ret.accepted.map(r => <ReturnRow key={backKey(r)} r={r} onOpen={onOpen} note={<span className="text-[#16A34A]">{L('Принято', 'Қабылданды', 'Accepted')} · {r.ok}</span>} />)}</Card>
          </>
        )}
      </div>

      {ret.inVan.length > 0 && !ret.waiting && (
        <div className="sticky z-10 bg-canvas/95 px-4 pb-3 pt-3 backdrop-blur" style={{ bottom: TAB_H }}>
          <Button onClick={() => setAsk(true)}>{L('Сдать возвраты', 'Қайтаруларды тапсыру', 'Hand in returns')}</Button>
        </div>
      )}
      {ask && (
        <Sheet title={L('Сдать возвраты', 'Қайтаруларды тапсыру', 'Hand in returns')} onClose={() => setAsk(false)}
          footer={<Button onClick={() => { handInReturns(); setAsk(false) }}>{L('Передал кладовщику', 'Қоймашыға бердім', 'Given to the storekeeper')}</Button>}>
          <p className="pb-1 text-[14px] leading-5 text-muted">{L('Отдайте товар на складе. Кладовщик проверит и подтвердит.', 'Тауарды қоймаға беріңіз. Қоймашы тексеріп, растайды.', 'Give the goods to the warehouse. The storekeeper checks and confirms them.')}</p>
          <div className="divide-y divide-line">{ret.inVan.map(r => <ReturnRow key={backKey(r)} r={r} />)}</div>
        </Sheet>
      )}
    </div>
  )
}

const Title = ({ children }: { children: ReactNode }) => <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{children}</h3>
const Card = ({ children }: { children: ReactNode }) => <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">{children}</div>

/** A returned product: name, reason, shop (each on its own line so nothing is cut), quantity. */
function ReturnRow({ r, note, onOpen }: { r: Back; note?: ReactNode; onOpen?: (id: string) => void }) {
  const SM = useSM()
  const p = SM.prod(r.pid), why = Object.fromEntries(dirOptions('returnReasons'))[r.why]
  const cls = 'flex w-full items-center gap-3 py-3 text-left'
  const body = (
    <>
      <ProductThumb p={p} />
      <span className="min-w-0 flex-1 text-[13px] leading-[18px]">
        <span className="line-clamp-2 text-[14px] leading-[19px]">{SM.pname(p)}</span>
        {why && <span className="mt-0.5 block text-muted">{why}</span>}
        <span className="block text-muted">{SM.nm(SM.shop(r.o.shop).name)}</span>
        {note && <span className="mt-0.5 block">{note}</span>}
      </span>
      <b className="shrink-0 text-[14px] font-semibold">{unitN(p.unit, r.n)}</b>
    </>
  )
  return onOpen ? <button type="button" onClick={() => onOpen(r.o.id)} className={cls}>{body}</button> : <div className={cls}>{body}</div>
}
