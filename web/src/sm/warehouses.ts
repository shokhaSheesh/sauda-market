import { SM } from './sm'
import { DIRECTORIES } from './directories'

/* Warehouses. Everything that lies or moves belongs to one of them: factory orders, receiving, stock, cells, picking, vans, returns, inventories.
 * A client's order goes to the warehouse that serves its delivery district, so every district has exactly one. */
export type Warehouse = { id: string; name: string; addr: string; areas: string[]; racks: number; shelves: number; off?: boolean }

/** The first warehouse. Records made before there were several belong to it. */
export const MAIN = 'w1'
const first = (): Warehouse => ({ id: MAIN, name: 'Илийский тракт', addr: 'Алматы, Илийский тракт, 7', areas: DIRECTORIES.districts.map(d => d.id), racks: SM.D.wh.racks, shelves: SM.D.wh.shelves })

export const whs = (): Warehouse[] => [SM.S.whs[MAIN] ?? first(), ...(Object.values(SM.S.whs) as Warehouse[]).filter(w => w.id !== MAIN)]
export const openWhs = (): Warehouse[] => whs().filter(w => !w.off)
export const whById = (id?: string): Warehouse => whs().find(w => w.id === (id || MAIN)) ?? whs()[0]
export const whName = (id?: string): string => SM.nm(whById(id).name)
/** While there is one warehouse, lists don't repeat its name. */
export const manyWhs = (): boolean => whs().length > 1
/** Who delivers to a district. A district nobody has taken yet goes to the first open warehouse. */
export const whOfArea = (area: string): string => (openWhs().find(w => w.areas.includes(area)) ?? openWhs()[0] ?? whs()[0]).id

/** The cell of a product. Each warehouse has its own places. */
export const cellKey = (wh: string, pid: string): string => (wh === MAIN ? pid : `${wh}/${pid}`)
SM.cellOf = (pid: string, wh: string): string => SM.S.cells[cellKey(wh, pid)] || (wh === MAIN ? SM.prod(pid).cell : '') || ''
