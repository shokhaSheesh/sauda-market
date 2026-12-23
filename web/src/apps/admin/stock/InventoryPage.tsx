import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { can, who } from '../access'
import { inventoryDoc } from '../exports'
import { signed } from '../supply/supplyData'
import { ExcelBtn } from '../ui/Excel'
import { SearchBox } from '../ui/Filters'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { QtyInput, savedToast } from '../ui/QtyInput'
import { Scanner } from '../ui/Scanner'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { clearFact, dropInv, finishInv, INV, invById, invLines, scanInv, setFact, whatText, type InvLine } from './inventoryData'

/** /admin/inventory/:id — how many should lie in each cell and how many really do. */
export function InventoryPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const { get, set } = useQuery(), nav = useNavigate(), back = useBack('/admin/inventory')
  const [last, setLast] = useState('')
  const [ask, setAsk] = useState<'' | 'finish' | 'drop'>('')
  const i = invById(id)
  if (!i) return <Navigate to="/admin/inventory" replace />
  const work = !i.done && can('inventory', 'edit'), lines = invLines(i), counted = lines.filter(l => l.fact != null), diff = counted.filter(l => l.diff), left = lines.filter(l => l.fact == null)
  const q = get('q').trim().toLowerCase(), tab = get('show')
  const rows = (tab === 'left' ? left : tab === 'diff' ? diff : lines).filter(l => !q || [SM.pname(l.pid), SM.prod(l.pid).barcode, l.cell].some(x => x.toLowerCase().includes(q)))
    .sort((a, b) => Number(b.pid === last) - Number(a.pid === last)) // the product scanned last is on top
  const columns: Column<InvLine>[] = [
    { id: 'cell', title: L('Ячейка', 'Ұяшық', 'Cell'), sort: l => l.cell, cell: l => <b className="whitespace-nowrap font-semibold">{l.cell || '—'}</b> },
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), sort: l => SM.pname(l.pid), cell: l => <span className="flex items-center gap-3"><ProductThumb p={SM.prod(l.pid)} /><span>{SM.pname(l.pid)}<span className="block text-[13px] tabular-nums text-muted">{SM.prod(l.pid).barcode}</span></span></span> },
    { id: 'sys', title: L('Должно быть', 'Болуы керек', 'Should be'), right: true, sort: l => l.sys, cell: l => unitN(SM.prod(l.pid).unit, l.sys) },
    { id: 'fact', title: L('По факту', 'Іс жүзінде', 'Counted'), right: true, cell: l => work ? (
      <span className="inline-flex items-center gap-1">
        {l.fact == null && <button type="button" onClick={() => { setFact(id, l.pid, Math.max(0, l.sys)); savedToast() }} className="h-9 rounded-lg px-2 text-[13px] font-medium text-brand hover:bg-canvas">{L('Сходится', 'Сәйкес', 'Matches')}</button>}
        <QtyInput value={l.fact} onChange={n => setFact(id, l.pid, n)} onClear={() => clearFact(id, l.pid)} label={`${L('По факту', 'Іс жүзінде', 'Counted')}: ${SM.pname(l.pid)}`} />
      </span>) : l.fact ?? <span className="text-muted">—</span> },
    { id: 'diff', title: L('Разница', 'Айырма', 'Difference'), right: true, sort: l => l.diff, cell: l => l.fact == null ? <span className="text-muted">—</span> : <span className={l.diff ? 'font-medium text-[#D92D20]' : 'text-muted'}>{signed(l.diff)}</span> },
  ]
  const finish = () => { finishInv(id); setAsk(''); toast(L('Инвентаризация завершена', 'Түгендеу аяқталды', 'Inventory finished')) }
  const drop = () => { dropInv(id); nav('/admin/inventory', { replace: true }); toast(L('Инвентаризация удалена', 'Түгендеу жойылды', 'Inventory deleted')) }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Инвентаризация', 'Түгендеу', 'Inventory')} ${id}`} aside={<span className={`text-[15px] font-semibold ${INV(i).cls}`}>{INV(i).t}</span>}
        sub={`${L('Посчитано', 'Саналды', 'Counted')} ${counted.length} ${L('из', '/', 'of')} ${i.pids.length}`}
        actions={<>
          <ExcelBtn doc={() => inventoryDoc(i)} />
          {!i.done && can('inventory', 'delete') && <Btn className="text-[#D92D20]" onClick={() => setAsk('drop')}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          {work && <>
            <Btn onClick={savedToast}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>
            <Btn look="primary" disabled={!counted.length} onClick={() => setAsk('finish')}>{L('Завершить', 'Аяқтау', 'Finish')}</Btn>
          </>}
        </>} />
      <Card>
        <div className="flex gap-10 text-[14px]">
          {([[L('Склад', 'Қойма', 'Warehouse'), whName(i.wh)], [L('Что считают', 'Не саналады', 'What is counted'), whatText(i)], [L('Начата', 'Басталды', 'Started'), `${SM.date(i.date)}, ${i.tm}`], [L('Начал', 'Бастаған', 'Started by'), who(i.by)],
            ...(i.done ? [[L('Завершена', 'Аяқталды', 'Finished'), `${SM.date(i.done.date)}, ${i.done.tm}`], [L('Завершил', 'Аяқтаған', 'Finished by'), who(i.done.by)]] : [])] as [string, string][]).map(([k, v]) => <span key={k}><span className="block text-[13px] text-muted">{k}</span>{v}</span>)}
        </div>
      </Card>
      {work && <Scanner paused={!!ask} demo={(left[0] ?? lines[0]) && SM.prod((left[0] ?? lines[0]).pid).barcode} onRead={c => { const r = scanInv(id, c); setLast(r.pid ?? ''); if (r.pid) set({ q: '', show: '', sort: '' }); return r.err }} />}
      <Tabs value={tab} onPick={s => set({ show: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: lines.length }, ...(i.done ? [] : [{ id: 'left', label: L('Не посчитаны', 'Саналмаған', 'Not counted'), n: left.length }]), { id: 'diff', label: L('С разницей', 'Айырмасы бар', 'With a difference'), n: diff.length }]} />
      <div className="flex items-center gap-4">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод, ячейка', 'Тауар, штрихкод, ұяшық', 'Product, barcode, cell')} />
        {work && <p className="text-[13px] text-muted">{L('Считайте только ячейки: товар, отложенный в собранные заказы, сюда не входит.', 'Тек ұяшықтарды санаңыз: жиналған тапсырыстарға бөлінген тауар кірмейді.', 'Count the cells only: goods put aside for picked orders aren’t included.')}</p>}
      </div>
      <Table rows={rows} columns={columns} rowKey={l => l.pid} mark={l => work && l.pid === last} empty={tab === 'left' ? L('Всё посчитано', 'Бәрі саналды', 'Everything is counted') : tab === 'diff' ? L('Разницы нет', 'Айырма жоқ', 'No differences') : L('Товаров не найдено', 'Тауар табылмады', 'No products found')} />
      {ask === 'finish' && (
        <Dialog title={L('Завершить инвентаризацию?', 'Түгендеуді аяқтау керек пе?', 'Finish the inventory?')} onClose={() => setAsk('')}
          footer={<><Btn onClick={() => setAsk('')}>{L('Продолжить подсчёт', 'Санауды жалғастыру', 'Keep counting')}</Btn><Btn look="primary" onClick={finish}>{L('Завершить', 'Аяқтау', 'Finish')}</Btn></>}>
          {diff.length ? <><p className="mb-1 text-[14px]">{L('Остатки изменятся:', 'Қалдықтар өзгереді:', 'The stock will change:')}</p>{diff.map(l => <Info key={l.pid} k={SM.pname(l.pid)}><span className="whitespace-nowrap">{SM.num(l.sys)} → {SM.num(l.fact)} <b className="font-semibold text-[#D92D20]">{signed(l.diff)}</b></span></Info>)}</>
            : <p className="text-[15px]">{L('Всё сходится, остатки не изменятся.', 'Бәрі сәйкес, қалдықтар өзгермейді.', 'Everything matches, the stock won’t change.')}</p>}
          {left.length > 0 && <p className="mt-3 text-[14px] text-[#A35A00]">{L('Не посчитано товаров:', 'Саналмаған тауар:', 'Products not counted:')} {left.length}. {L('Их остатки не изменятся.', 'Олардың қалдығы өзгермейді.', 'Their stock won’t change.')}</p>}
        </Dialog>
      )}
      {ask === 'drop' && (
        <Dialog title={L('Удалить инвентаризацию?', 'Түгендеуді жою керек пе?', 'Delete the inventory?')} onClose={() => setAsk('')}
          footer={<><Btn onClick={() => setAsk('')}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={drop}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <p className="text-[15px]">{L('Подсчёт пропадёт, остатки не изменятся.', 'Санау жойылады, қалдықтар өзгермейді.', 'The count will be lost, the stock won’t change.')}</p>
        </Dialog>
      )}
    </div>
  )
}
