import { useSearchParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { MonthCalendar, dayTitle } from '../../ui/MonthCalendar'
import { ScreenHeader } from '../shop/ScreenHeader'
import { dayVisits, visits } from './agentData'
import { VisitList } from './VisitList'

/** /agent/calendar: every visit, past and planned. Dots mark days with visits; the chosen day (?d=) is listed below. */
export function VisitCalendar({ onBack, onVisit }: { onBack: () => void; onVisit: (id: string) => void }) {
  const SM = useSM()
  const [params, setParams] = useSearchParams()
  const day = params.get('d') ?? SM.TODAY
  const list = dayVisits(day)
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Все визиты', 'Барлық сапар', 'All visits')} onBack={onBack} />
      <div className="flex-1 pb-8">
        <div className="rounded-b-[22px] bg-white px-4 pb-3 pt-1">
          <MonthCalendar value={day} onPick={d => setParams({ d }, { replace: true })} marks={new Set(visits().map(v => v.date))} />
        </div>
        <h3 className="px-4 pb-2.5 pt-5 text-[18px] font-bold tracking-[-0.2px]">{day === SM.TODAY ? L('Сегодня', 'Бүгін', 'Today') : dayTitle(day)}</h3>
        <VisitList list={list} onVisit={onVisit} />
      </div>
    </div>
  )
}
