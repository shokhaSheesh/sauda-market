import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { unitN } from '../../shop/units'
import { canEdit } from '../access'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { Table } from '../ui/Table'
import { TextField } from '../ui/TextField'
import { signed } from '../supply/supplyData'
import { moveColumns } from './Moves'
import { batches, cellOwner, cellsOf, inCell, moves, moveTo, recount, stock, writeOff, zones } from './stockData'

/** /admin/stock/:pid — one product: how much there is, its best-before dates and movements. */
export function StockPage() {
  const SM = useSM()
  const { pid = '' } = useParams()
  const back = useBack('/admin/stock')
  const [act, setAct] = useState<'' | 'cell' | 'off' | 'count'>('')
  const r = stock().find(x => x.p.id === pid)
  if (!r) return <Navigate to="/admin/stock" replace />
  const { p } = r, list = batches(pid), here = inCell(pid), close = () => setAct('')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={SM.pname(p)} sub={`${p.barcode} · ${SM.nm(SM.fac(p.factory).name)}`}
        actions={canEdit('stock') && <>
          <Btn onClick={() => setAct('cell')}>{L('Переместить', 'Ауыстыру', 'Move')}</Btn>
          <Btn onClick={() => setAct('count')}>{L('Пересчитать', 'Қайта санау', 'Recount')}</Btn>
          <Btn disabled={here <= 0} className="disabled:opacity-40" onClick={() => setAct('off')}>{L('Списать', 'Есептен шығару', 'Write off')}</Btn>
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <Table rows={moves(pid).map((m, k) => ({ ...m, key: String(k) }))} columns={moveColumns(false)} rowKey={m => m.key} to={m => m.to ?? `/admin/stock/${pid}`} empty={L('Движений нет', 'Қозғалыс жоқ', 'No movements')} />
        <div className="flex flex-col gap-4">
          <Card>
            <ProductThumb p={p} />
            <div className="mt-2">
              <Info k={L('Ячейка', 'Ұяшық', 'Cell')}><b className="font-semibold">{r.cell}</b></Info>
              <Info k={L('На складе', 'Қоймада', 'In warehouse')}><b className="font-semibold">{unitN(p.unit, r.hand)}</b></Info>
              <Info k={L('Для заказов', 'Тапсырыстарға', 'For orders')}>{SM.num(r.need)}</Info>
              {r.free < 0 ? <Info k={L('Не хватает', 'Жетіспейді', 'Short by')}><b className="font-semibold text-[#D92D20]">{SM.num(-r.free)}</b></Info> : <Info k={L('Свободно', 'Бос', 'Free')}>{SM.num(r.free)}</Info>}
            </div>
          </Card>
          {list.length > 0 && (
            <Card title={L('Срок годности', 'Жарамдылық мерзімі', 'Best before')}>
              {list.map(b => <Info key={b.po} k={b.exp ? SM.date(b.exp, true) : L('не указан', 'көрсетілмеген', 'not set')}>{unitN(p.unit, b.left)}</Info>)}
            </Card>
          )}
        </div>
      </div>
      {act === 'cell' && <CellDialog pid={pid} onClose={close} />}
      {act === 'off' && <OffDialog pid={pid} max={here} onClose={close} />}
      {act === 'count' && <CountDialog pid={pid} now={here} onClose={close} />}
    </div>
  )
}

const Cancel = ({ onClick }: { onClick: () => void }) => <Btn onClick={onClick}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn>

function CellDialog({ pid, onClose }: { pid: string; onClose: () => void }) {
  const SM = useSM()
  const cur: string = SM.cellOf(pid)
  const [zone, setZone] = useState(cur[0])
  const [cell, setCell] = useState('')
  return (
    <Dialog title={L('Новая ячейка', 'Жаңа ұяшық', 'New cell')} onClose={onClose}
      footer={<><Cancel onClick={onClose} /><Btn look="primary" disabled={!cell} onClick={() => { moveTo(pid, cell); onClose(); savedToast() }}>{L('Переместить', 'Ауыстыру', 'Move')}</Btn></>}>
      <p className="mb-2 text-[14px] text-muted">{L('Сейчас', 'Қазір', 'Now')}: {cur}</p>
      <RadioList label={L('Зона', 'Аймақ', 'Zone')} value={zone} onPick={z => { setZone(z); setCell('') }} items={zones().map(([id, title]) => ({ id, title }))} />
      <div className="mt-3 grid grid-cols-3 gap-2">
        {cellsOf(zone).map(c => (
          <button key={c} type="button" disabled={!!cellOwner(c)} aria-pressed={cell === c} onClick={() => setCell(c)}
            className={`h-10 rounded-[10px] border text-[14px] tabular-nums disabled:cursor-default disabled:border-transparent disabled:bg-canvas disabled:text-[#A5A7AD] ${cell === c ? 'border-brand bg-brand-050 font-semibold text-brand' : 'border-line enabled:hover:border-[#C4C6CC]'}`}>{c}</button>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted">{L('Серые ячейки заняты', 'Сұр ұяшықтар бос емес', 'Grey cells are taken')}</p>
    </Dialog>
  )
}

function OffDialog({ pid, max, onClose }: { pid: string; max: number; onClose: () => void }) {
  const SM = useSM()
  const [n, setN] = useState('')
  const [why, setWhy] = useState('')
  const ok = +n > 0 && +n <= max && !!why
  return (
    <Dialog title={L('Списать товар', 'Тауарды есептен шығару', 'Write off')} onClose={onClose}
      footer={<><Cancel onClick={onClose} /><Btn look="primary" disabled={!ok} onClick={() => { writeOff(pid, +n, why); onClose(); savedToast() }}>{L('Списать', 'Есептен шығару', 'Write off')}</Btn></>}>
      <p className="mb-3 text-[14px] text-muted">{L('В ячейке', 'Ұяшықта', 'In the cell')}: {unitN(SM.prod(pid).unit, max)}</p>
      <TextField autoFocus numeric label={L('Количество', 'Саны', 'Quantity')} value={n} onChange={setN} />
      {+n > max && <p role="alert" className="mt-2 text-[13px] text-[#D92D20]">{L('Больше, чем есть в ячейке', 'Ұяшықтағыдан көп', 'More than there is in the cell')}</p>}
      <div className="mt-3"><RadioList label={L('Причина', 'Себебі', 'Reason')} value={why} onPick={setWhy} items={dirOptions('writeOffReasons').map(([id, title]) => ({ id, title }))} /></div>
    </Dialog>
  )
}

/** The storekeeper counts the cell; the difference becomes a movement. */
function CountDialog({ pid, now, onClose }: { pid: string; now: number; onClose: () => void }) {
  const SM = useSM()
  const [n, setN] = useState('')
  const d = +n - now
  const save = () => { if (!n) return; recount(pid, +n); onClose(); savedToast() }
  return (
    <Dialog title={L('Пересчитать товар', 'Тауарды қайта санау', 'Recount')} onClose={onClose}
      footer={<><Cancel onClick={onClose} /><Btn look="primary" disabled={!n} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <p className="mb-3 text-[14px] text-muted">{L('Должно быть в ячейке', 'Ұяшықта болуы керек', 'Should be in the cell')}: {unitN(SM.prod(pid).unit, now)}</p>
      <TextField autoFocus numeric label={L('По факту', 'Іс жүзінде', 'Counted')} value={n} onChange={setN} onEnter={save} />
      {n && <p className="mt-2 text-[14px]">{d ? <>{L('Разница', 'Айырма', 'Difference')}: <b className="font-semibold">{signed(d)}</b></> : L('Всё сходится', 'Бәрі сәйкес', 'It matches')}</p>}
    </Dialog>
  )
}
