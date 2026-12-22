import { Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { whName } from '../../../sm/warehouses'
import { ProductThumb } from '../../../ui/ProductThumb'
import { unitN } from '../../shop/units'
import { roleName } from '../access'
import { correctionDoc } from '../exports'
import { signed } from '../supply/supplyData'
import { ExcelBtn } from '../ui/Excel'
import { Card, Info, PageHead, useBack } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { corById, type CorLine } from './correctionData'

/** /admin/corrections/:id — a saved correction. It can't be edited; a mistake is fixed by another one. */
export function CorrectionPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/corrections'), c = corById(id)
  if (!c) return <Navigate to="/admin/corrections" replace />
  const columns: Column<CorLine>[] = [
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), cell: l => <span className="flex items-center gap-3"><ProductThumb p={SM.prod(l.pid)} /><span>{SM.pname(l.pid)}<span className="block text-[13px] tabular-nums text-muted">{SM.prod(l.pid).barcode}</span></span></span> },
    { id: 'was', title: L('Было', 'Болған', 'Was'), right: true, cell: l => unitN(SM.prod(l.pid).unit, l.was) },
    { id: 'now', title: L('Стало', 'Болды', 'Now'), right: true, cell: l => <b className="font-semibold">{unitN(SM.prod(l.pid).unit, l.now)}</b> },
    { id: 'diff', title: L('Изменение', 'Өзгеріс', 'Change'), right: true, cell: l => signed(l.now - l.was) },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Корректировка', 'Түзету', 'Correction')} ${id}`} sub={`${SM.date(c.date)}, ${c.tm}`} actions={<ExcelBtn doc={() => correctionDoc(c)} />} />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <Table rows={c.lines} columns={columns} rowKey={l => l.pid} to={l => `/admin/stock/${l.pid}?wh=${c.wh}`} empty="" />
        <Card>
          <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(c.wh)}</Info>
          <Info k={L('Причина', 'Себебі', 'Reason')}>{dirLabel('correctReasons', c.why)}</Info>
          <Info k={L('Комментарий', 'Түсініктеме', 'Note')}>{c.note}</Info>
          <Info k={L('Кто', 'Кім', 'By')}>{roleName(c.by)}</Info>
        </Card>
      </div>
    </div>
  )
}
