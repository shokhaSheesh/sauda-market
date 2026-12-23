import { L } from '../../../sm/useSM'
import { ACTS, actsOf, type Act, type PageId, type Rights } from '../../../sm/roles'
import { Icon } from '../../../ui/Icon'
import { can, GROUPS } from '../access'
import { Tick } from '../ui/PickList'
import { actName, actNote, groupName, setAct } from './roleData'

type Cell = [PageId, Act]
/** Checkboxes: pages down, actions across. The title row and the group rows tick a whole column. */
export function RightsTable({ value, onChange, off }: { value: Rights; onChange: (r: Rights) => void; off: boolean }) {
  const has = ([p, a]: Cell) => !!value[p]?.includes(a)
  const box = (cells: Cell[], name: string, note = '') => {
    // a person without the admin role can only give what they have
    const mine = cells.filter(([p, a]) => can(p, a)), on = cells.filter(has).length, all = on === cells.length
    if (!cells.length) return null
    return (
      <button type="button" role="checkbox" aria-checked={all ? true : on ? 'mixed' : false} aria-label={name} disabled={off || !mine.length}
        onClick={() => onChange(mine.reduce((r, [p, a]) => setAct(r, p, a, !mine.every(has)), value))}
        className="-mx-2 flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-left enabled:hover:bg-canvas disabled:cursor-default disabled:opacity-50">
        <Tick on={all} some={on > 0} />{note && <span className="text-[13px] leading-4 text-muted">{note}</span>}
      </button>
    )
  }
  const column = (ids: PageId[], a: Act): Cell[] => ids.filter(p => actsOf(p).includes(a)).map(p => [p, a])
  const every = GROUPS.flatMap(g => g.pages.map(p => p.id)), td = 'px-3 py-1'
  return (
    <section className="rounded-2xl bg-white">
      <table className="w-full table-fixed text-left text-[14px]">
        <thead>
          <tr>
            {[L('Раздел', 'Бөлім', 'Section'), ...ACTS.map(actName)].map((t, i) => (
              <th key={i} className={`sticky top-[120px] z-10 border-b border-line bg-white px-3 py-2 font-semibold first:rounded-tl-2xl first:pl-5 last:rounded-tr-2xl last:pr-5 ${i ? '' : 'w-[28%]'}`}>
                {i ? <span className="flex items-center gap-2.5">{box(column(every, ACTS[i - 1]), `${t}: ${L('все разделы', 'барлық бөлім', 'all sections')}`)}{t}</span> : t}
              </th>
            ))}
          </tr>
        </thead>
        {GROUPS.map(g => (
          <tbody key={groupName(g)}>
            <tr className="border-b border-line bg-[#F8F9FB]">
              <th scope="rowgroup" className={`${td} pl-5 text-[13px] font-semibold text-muted`}>{groupName(g)}</th>
              {ACTS.map(a => <td key={a} className={td}>{box(column(g.pages.map(p => p.id), a), `${groupName(g)}: ${actName(a)}`)}</td>)}
            </tr>
            {g.pages.map(p => (
              <tr key={p.id} className="border-b border-line">
                <th scope="row" className={`${td} pl-5 font-medium`}><span className="flex items-center gap-2.5"><Icon name={p.icon} size={18} className="shrink-0 text-muted" />{p.label()}</span></th>
                {ACTS.map(a => <td key={a} className={td}>{actsOf(p.id).includes(a) && box([[p.id, a]], `${p.label()}: ${actName(a)}`, actNote(p.id, a))}</td>)}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </section>
  )
}
