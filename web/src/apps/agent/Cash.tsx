import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { ScreenHeader } from '../shop/ScreenHeader'
import { TAB_H } from '../shop/order'
import { DayList } from './CashHistory'
import { conf } from '../../sm/settings'
import { cashShift, handInCash, pastDays } from './courierData'

/** /agent/courier/cash: cash the courier holds (kept until it is handed in), today's money, past days.
 *  Cash is handed to the warehouse cashier, who accepts it in the admin panel («Касса доставщиков»). */
export function Cash({ onOpen, onHistory }: { onOpen: (id: string) => void; onHistory: () => void }) {
  const SM = useSM()
  const [ask, setAsk] = useState(false)
  const k = cashShift()

  const row = 'flex items-center gap-3 py-3 text-[14px]'
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Касса', 'Касса', 'Cash')} />
      <div className="flex-1 pb-6">
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <span className="block text-[14px] text-muted">{L('Наличные на руках', 'Қолдағы қолма-қол ақша', 'Cash on hand')}</span>
          <b className="mt-0.5 block text-[28px] font-bold tracking-[-0.6px]">{SM.money(k.hand)}</b>
          {conf().cashLimit > 0 && k.hand >= conf().cashLimit && !k.waiting && <span className="mt-1 block text-[13px] text-[#D92D20]">{L('Сдайте кассу: лимит', 'Кассаны тапсырыңыз: лимит', 'Hand the cash in: the limit is')} {SM.money(conf().cashLimit)}</span>}
          {k.waiting && <span className="mt-1 block text-[13px] text-[#B45309]">{L('Кассир пересчитывает', 'Кассир санап жатыр', 'The cashier is counting')} {SM.money(k.waiting.sum)}</span>}
        </div>

        <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{L('Сегодня', 'Бүгін', 'Today')} · {SM.date(SM.TODAY)}</h3>
        <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
          {([['now', 'cash'], ['card', 'card'], ['qr', 'qr']] as const).map(([how, icon]) => (
            <div key={how} className={row}>
              <Icon name={icon} size={20} className="shrink-0 text-brand" />
              <span className="flex-1">{SM.tx(SM.D.pays[how])}{how !== 'now' && <span className="block text-[13px] text-muted">{L('Сразу на счёт Sauda', 'Бірден Sauda шотына', 'Straight to Sauda’s account')}</span>}</span>
              <b className="font-semibold">{SM.money(k.by[how] || 0)}</b>
            </div>
          ))}
          <div className="flex justify-between py-3.5 text-[15px]"><span className="text-muted">{L('Всего', 'Барлығы', 'Total')}</span><b className="font-semibold">{SM.money(k.total)}</b></div>
        </div>

        {k.accepted.length > 0 && (
          <>
            <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{L('Сдано кассиру', 'Кассирге тапсырылды', 'Handed to the cashier')}</h3>
            <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
              {k.accepted.map((h, i) => (
                <div key={i} className={row}>
                  <Icon name="check" size={18} stroke={2.6} className="shrink-0 text-[#16A34A]" />
                  <span className="flex-1">{L('Принято', 'Қабылданды', 'Accepted')} · {h.ok}{(h.fact ?? h.sum) < h.sum && <span className="block text-[13px] text-[#DC2626]">{L('Не хватило', 'Жетпеді', 'Short by')} {SM.money(h.sum - h.fact!)}</span>}</span>
                  <b className="font-semibold">{SM.money(h.fact ?? h.sum)}</b>
                </div>
              ))}
            </div>
          </>
        )}

        {k.list.length > 0 && (
          <>
            <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{L('Оплаты', 'Төлемдер', 'Payments')} · {k.list.length}</h3>
            <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
              {k.list.map(({ id, se }) => (
                <button key={id} type="button" onClick={() => onOpen(id)} className={`${row} w-full text-left`}>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[15px] font-semibold">{SM.nm(SM.shop(SM.order(id).shop).name)}</b>
                    <span className="block truncate text-[13px] text-muted">{se.tm} · {SM.tx(SM.D.pays[se.how])}</span>
                  </span>
                  <b className="shrink-0 font-semibold">{SM.money(se.amount)}</b>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-baseline justify-between px-4 pb-2 pt-5">
          <h3 className="text-[17px] font-bold tracking-[-0.2px]">{L('Прошлые дни', 'Өткен күндер', 'Past days')}</h3>
          <button type="button" onClick={onHistory} className="text-[14px] font-medium text-brand">{L('Все', 'Барлығы', 'All')}</button>
        </div>
        <DayList list={pastDays().slice(0, 3)} />
      </div>

      {k.hand > 0 && !k.waiting && (
        <div className="sticky z-10 bg-canvas/95 px-4 pb-3 pt-3 backdrop-blur" style={{ bottom: TAB_H }}>
          <Button onClick={() => setAsk(true)}>{L('Сдать кассу', 'Кассаны тапсыру', 'Hand in cash')}</Button>
        </div>
      )}
      {ask && (
        <Sheet title={L('Сдать кассу', 'Кассаны тапсыру', 'Hand in cash')} onClose={() => setAsk(false)}
          footer={<Button onClick={() => { handInCash(); setAsk(false) }}>{L('Передал кассиру', 'Кассирге бердім', 'Given to the cashier')}</Button>}>
          <div className="py-4 text-center">
            <b className="block text-[30px] font-bold tracking-[-0.6px]">{SM.money(k.hand)}</b>
            <p className="mx-auto mt-1.5 max-w-[280px] text-[14px] leading-5 text-muted">{L('Отдайте наличные кассиру на складе. Кассир пересчитает и подтвердит сумму.', 'Қолма-қол ақшаны қоймадағы кассирге беріңіз. Кассир санап, соманы растайды.', 'Give the cash to the warehouse cashier. They count it and confirm the sum.')}</p>
          </div>
        </Sheet>
      )}
    </div>
  )
}
