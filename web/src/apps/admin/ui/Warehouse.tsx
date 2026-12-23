import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { openWhs, whName, whs } from '../../../sm/warehouses'
import { myWh } from '../access'
import type { Cols } from './Excel'
import { FilterSelect } from './Filters'
import type { Column } from './Table'

const title = () => L('Склад', 'Қойма', 'Warehouse')
/** The warehouse chosen in the lists: one choice for all pages, so a storekeeper picks theirs once. '' = all.
 *  A person tied to a warehouse sees only that one. */
export const curWh = (): string => myWh() || (whs().some(w => w.id === SM.S.adWh) ? SM.S.adWh : '')
export const inWh = (id: string): boolean => !curWh() || curWh() === id
/** Warehouses the person can work in now. */
export const myOpenWhs = () => (myWh() ? whs().filter(w => w.id === myWh()) : openWhs())
/** Filter and column «Склад»: on every page of the warehouse and delivery sections, even with one warehouse. */
export const WhFilter = () => myWh() ? <span className="flex h-10 items-center rounded-[10px] border border-line bg-white px-3 text-[14px] font-medium">{whName(myWh())}</span> : <FilterSelect label={title()} value={curWh()} options={whs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={id => { SM.S.adWh = id; SM.save() }} />
export const whColumn = <T,>(of: (r: T) => string): Column<T>[] => ([{ id: 'wh', title: title(), sort: r => whName(of(r)), cell: r => whName(of(r)) }])
export const whCols = <T,>(of: (r: T) => string): Cols<T> => ([[title(), r => whName(of(r))]])
