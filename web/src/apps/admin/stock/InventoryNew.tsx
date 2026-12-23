import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { toast } from '../../../ui/Toast'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { PickList } from '../ui/PickList'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { curWh, myOpenWhs } from '../ui/Warehouse'
import { countedIn, pidsOf, startInv, type What } from './inventoryData'

/** /admin/inventory/new — which warehouse and what to count. */
export function InventoryNew() {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/inventory')
  const [wh, setWh] = useState(myOpenWhs().find(w => w.id === curWh())?.id ?? myOpenWhs()[0].id)
  const [what, setWhat] = useState<What>('all')
  const [of, setOf] = useState<string[]>([])
  const pids = pidsOf(what, of), busy = countedIn(wh, pids)
  const start = () => { const id = startInv(wh, what, of); toast(L('Инвентаризация начата', 'Түгендеу басталды', 'Inventory started')); nav(`/admin/inventory/${id}`, { replace: true }) }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={L('Новая инвентаризация', 'Жаңа түгендеу', 'New inventory')}
        actions={<Btn look="primary" disabled={!pids.length || !!busy} onClick={start}>{L('Начать подсчёт', 'Санауды бастау', 'Start counting')}</Btn>} />
      <Card className="max-w-[640px]">
        <SelectField label={L('Склад', 'Қойма', 'Warehouse')} value={wh} options={myOpenWhs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={setWh} />
        <h2 className="mb-1 mt-5 text-[16px] font-bold tracking-[-0.2px]">{L('Что считаем', 'Не санаймыз', 'What to count')}</h2>
        <RadioList label={L('Что считаем', 'Не санаймыз', 'What to count')} value={what} onPick={x => { setWhat(x as What); setOf([]) }} items={[
          { id: 'all', title: L('Весь склад', 'Бүкіл қойма', 'The whole warehouse') }, { id: 'cat', title: L('Категории', 'Санаттар', 'Categories') }, { id: 'brand', title: L('Бренды', 'Брендтер', 'Brands') }]} />
        {what !== 'all' && (
          <div className="mt-2">
            <PickList key={what} title={what === 'cat' ? L('Категории', 'Санаттар', 'Categories') : L('Бренды', 'Брендтер', 'Brands')} value={of} onChange={setOf}
              items={what === 'cat' ? SM.D.cats.map((c: any) => ({ id: c.id, title: SM.tx(c) })) : SM.D.brands.map((b: any) => ({ id: b.id, title: SM.nm(b.name) }))} />
          </div>
        )}
        <div className="mt-4 border-t border-line pt-3"><Info k={L('Товаров к подсчёту', 'Саналатын тауар', 'Products to count')}><b className="font-semibold">{pids.length}</b></Info></div>
        {busy && <p role="alert" className="mt-1 text-[14px] text-[#D92D20]">{L('Часть этих товаров уже считают в', 'Бұл тауарлардың бір бөлігі саналып жатыр:', 'Some of these products are already being counted in')} {busy.id}</p>}
      </Card>
    </div>
  )
}
