import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { Btn, Card, PageHead, useBack } from '../ui/Page'
import { canChange, goods, payable, payableFor, prepaid, saveQty, sumOf } from './orderData'

/** /admin/orders/:id/edit — change quantities before picking; 0 removes the product. */
export function OrderEdit() {
  const SM = useSM()
  const { id = '' } = useParams()
  const url = `/admin/orders/${id}`, back = useBack(url)
  const [qty, setQty] = useState<Record<string, number>>({})
  const o = SM.order(id)
  if (!o || !canChange(o)) return <Navigate to={url} replace />

  const lines = goods(o), of = (i: any): number => qty[i.pid] ?? i.qty
  const changed = lines.some(i => of(i) !== i.qty), none = lines.every(i => of(i) === 0)
  const total = sumOf(o, qty), min: number = SM.D.dists[0].minOrder
  const pay = payableFor(o, total), refund = prepaid(o) ? payable(o) - pay : 0
  // an order paid in advance can only get smaller
  const maxOf = (i: any): number => (prepaid(o) ? i.qty : i.qty + SM.stk(i.pid))
  const put = (i: any, n: number) => setQty(q => ({ ...q, [i.pid]: Math.max(0, Math.min(maxOf(i), Math.floor(n) || 0)) }))
  const save = () => { saveQty(o.id, qty); toast(L('Заказ изменён', 'Тапсырыс өзгертілді', 'Order updated')); back() }
  const step = 'grid size-9 place-items-center rounded-lg text-[20px] leading-none hover:bg-canvas disabled:cursor-default disabled:opacity-30'

  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Количество в заказе', 'Тапсырыстағы саны', 'Quantities in order')} ${o.id}`} sub={SM.nm(SM.shop(o.shop).name)}
        actions={<>
          <Btn onClick={back}>{L('Не сохранять', 'Сақтамау', 'Discard')}</Btn>
          <Btn look="primary" disabled={!changed || none} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>
        </>} />
      <Card>
        <table className="w-full text-[14px]">
          <tbody>
            {lines.map(i => {
              const p = SM.prod(i.pid), n = of(i), name = SM.pname(p)
              return (
                <tr key={i.pid} className="border-b border-line last:border-b-0">
                  <td className={`w-[68px] py-3 ${n ? '' : 'opacity-40'}`}><ProductThumb p={p} /></td>
                  <td className={`py-3 pr-4 ${n ? '' : 'text-muted line-through'}`}>{name}<span className="block text-[13px] text-muted">{p.barcode}</span></td>
                  <td className="whitespace-nowrap py-3 pr-6 text-[13px] text-muted">{n !== i.qty && `${L('было', 'болды', 'was')} ${i.qty}`}</td>
                  <td className="w-[170px] py-3">
                    <span className="flex w-fit items-center rounded-[10px] border border-line focus-within:border-brand">
                      <button type="button" className={step} disabled={!n} onClick={() => put(i, n - 1)} aria-label={`${L('Меньше', 'Азайту', 'Less')}: ${name}`}>−</button>
                      <input inputMode="numeric" value={n} onChange={e => put(i, Number(e.target.value.replace(/\D/g, '')))} onFocus={e => e.target.select()} aria-label={name} className="w-14 text-center font-semibold tabular-nums outline-none" />
                      <button type="button" className={step} disabled={n >= maxOf(i)} onClick={() => put(i, n + 1)} aria-label={`${L('Больше', 'Көбейту', 'More')}: ${name}`}><Icon name="plus" size={16} /></button>
                    </span>
                  </td>
                  <td className="w-14 py-3 text-muted">{SM.unit(p.unit)}</td>
                  <td className="w-[130px] whitespace-nowrap py-3 text-right font-semibold tabular-nums">{SM.money(n * i.price)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="flex items-baseline gap-4 border-t border-line pt-4 text-[14px]">
          <span className="flex-1">
            {none ? <span className="text-muted">{L('Чтобы убрать все товары, отмените заказ', 'Барлық тауарды алу үшін тапсырысты жойыңыз', 'To remove everything, cancel the order')}</span>
              : refund > 0 ? <>{L('Вернуть клиенту', 'Клиентке қайтару', 'Refund due')} {SM.money(refund)}</>
              : total < min && <span className="text-[#A35A00]">{L('Меньше минимального заказа', 'Ең аз тапсырыстан кем', 'Below the minimum order')} {SM.money(min)}</span>}
          </span>
          <span className="text-muted">{L('К оплате', 'Төлеуге', 'To pay')}</span><b className="text-[18px] font-bold">{SM.money(pay)}</b>
        </div>
      </Card>
    </div>
  )
}
