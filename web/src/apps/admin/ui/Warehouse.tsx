import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { whName, whs } from '../../../sm/warehouses'
import type { Cols } from './Excel'
import { FilterSelect } from './Filters'
import type { Column } from './Table'

const title = () => L('Склад', 'Қойма', 'Warehouse')
/** The warehouse chosen in the lists: one choice for all pages, so a storekeeper picks theirs once. '' = all. */
export const curWh = (): string => (whs().some(w => w.id === SM.S.adWh) ? SM.S.adWh : '')
export const inWh = (id: string): boolean => !curWh() || curWh() === id
/** Filter and column «Склад»: on every page of the warehouse and delivery sections, even with one warehouse. */
export const WhFilter = () => <FilterSelect label={title()} value={curWh()} options={whs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={id => { SM.S.adWh = id; SM.save() }} />
export const whColumn = <T,>(of: (r: T) => string): Column<T>[] => ([{ id: 'wh', title: title(), sort: r => whName(of(r)), cell: r => whName(of(r)) }])
export const whCols = <T,>(of: (r: T) => string): Cols<T> => ([[title(), r => whName(of(r))]])
