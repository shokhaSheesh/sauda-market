import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { dayTitle } from '../../../ui/MonthCalendar'
import { allVisits, GOAL, vState, type Visit } from '../../agent/agentData'
import { ExcelBtn, listSheet } from '../ui/Excel'
import { Btn } from '../ui/Page'
import { useQuery } from '../ui/useQuery'
import { agentName, agents } from './agentsData'
import { stateCls, stateText, VisitsHead } from './Visits'

/** /admin/visits/week?d= — agents by days, one week. */
export function VisitWeek() {
  const SM = useSM()
  const { get, set } = useQuery()
  const d: string = /^\d{4}-\d\d-\d\d$/.test(get('d')) ? get('d') : SM.TODAY, shift = (n: number): string => SM.addDays(d, n)
  const monday = shift(-((new Date(d + 'T12:00:00').getDay() + 6) % 7)), days: string[] = Array.from({ length: 7 }, (_, i) => SM.addDays(monday, i))
  const list = allVisits().filter(v => v.date >= days[0] && v.date <= days[6] && vState(v) !== 'off')
  const rows = agents().filter(a => !a.off || list.some(v => v.agent === a.id)), shop = (v: Visit): string => SM.nm(SM.shop(v.shop).name)
  const period = `${SM.date(days[0])} – ${SM.date(days[6])}`, arrow = 'grid size-10 place-items-center rounded-[10px] border border-line bg-white hover:bg-canvas'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <VisitsHead value="week" excel={<ExcelBtn disabled={!list.length} doc={() => ({ name: `${L('Визиты', 'Сапарлар', 'Visits')} ${period}`, sheets: [listSheet(L('Визиты', 'Сапарлар', 'Visits'), list, [
        [L('Дата', 'Күні', 'Date'), v => `${v.date}T${v.time}`], [L('Агент', 'Агент', 'Agent'), v => agentName(v.agent)], [L('Клиент', 'Клиент', 'Client'), shop], [L('Цель', 'Мақсаты', 'Goal'), v => GOAL[v.goal]()], [L('Статус', 'Күйі', 'Status'), v => stateText(vState(v))]])] })} />} />
      <div className="flex items-center gap-2">
        <button type="button" className={arrow} onClick={() => set({ d: shift(-7) })} aria-label={L('Предыдущая неделя', 'Алдыңғы апта', 'Previous week')}><Icon name="chev-l" size={17} /></button>
        <button type="button" className={arrow} onClick={() => set({ d: shift(7) })} aria-label={L('Следующая неделя', 'Келесі апта', 'Next week')}><Icon name="chev-r" size={17} /></button>
        <b className="px-2 text-[16px] font-semibold">{period}</b>
        {!days.includes(SM.TODAY) && <Btn onClick={() => set({ d: '' })}>{L('Эта неделя', 'Осы апта', 'This week')}</Btn>}
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[1080px] table-fixed text-left text-[13px]">
          <thead><tr className="border-b border-line text-muted">
            <th className="w-[140px] py-3 pl-5 pr-2 font-normal">{L('Агент', 'Агент', 'Agent')}</th>
            {days.map(x => <th key={x} className={`px-1.5 py-3 font-normal ${x === SM.TODAY ? 'font-semibold text-brand' : ''}`}>{dayTitle(x)}</th>)}
          </tr></thead>
          <tbody>{rows.map(a => (
            <tr key={a.id} className="border-b border-line last:border-b-0">
              <td className="py-3 pl-5 pr-2 align-top"><Link to={`/admin/agents/${a.id}?tab=visits`} className="text-[14px] font-semibold hover:text-brand">{SM.nm(a.name)}</Link></td>
              {days.map(x => (
                <td key={x} className={`px-1.5 py-2 align-top ${x === SM.TODAY ? 'bg-brand/[.03]' : ''}`}>
                  {list.filter(v => v.agent === a.id && v.date === x).map(v => (
                    <Link key={v.id} to={`/admin/visits/${v.id}`} className="mb-1 block rounded-lg bg-canvas px-2 py-1.5 last:mb-0 hover:bg-line">
                      <b className="font-semibold tabular-nums">{v.time}</b><span className="block break-words leading-snug">{shop(v)}</span>
                      <span className={stateCls(vState(v))}>{stateText(vState(v))}</span>
                    </Link>
                  ))}
                </td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
