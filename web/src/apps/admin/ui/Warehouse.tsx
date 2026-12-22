import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { manyWhs, whName, whs } from '../../../sm/warehouses'
import type { Cols } from './Excel'
import { FilterSelect } from './Filters'
import type { Column } from './Table'

const title = () => L('Склад', 'Қойма', 'Warehouse')
/** The warehouse chosen in the lists: one choice for all pages, so a storekeeper picks theirs once. '' = all. */
export const curWh = (): string => (manyWhs() && whs().some(w => w.id === SM.S.adWh) ? SM.S.adWh : '')
export const inWh = (id: string): boolean => !curWh() || curWh() === id
/** Everything about warehouses in lists appears only when there is more than one. */
export const WhFilter = () => manyWhs() && <FilterSelect label={title()} value={curWh()} options={whs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={id => { SM.S.adWh = id; SM.save() }} />
export const whColumn = <T,>(of: (r: T) => string): Column<T>[] => (manyWhs() ? [{ id: 'wh', title: title(), sort: r => whName(of(r)), cell: r => whName(of(r)) }] : [])
export const whCols = <T,>(of: (r: T) => string): Cols<T> => (manyWhs() ? [[title(), r => whName(of(r))]] : [])
