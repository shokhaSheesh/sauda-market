import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { toast } from '../../../ui/Toast'
import { Btn } from './Page'
import { sortRows, type Column } from './Table'
import { useQuery } from './useQuery'
import { xlsx, type Sheet, type Val } from './xlsx'

export type Doc = { name: string; sheets: Sheet[] }
export function saveExcel({ name, sheets }: Doc) {
  const url = URL.createObjectURL(new Blob(xlsx(sheets), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const a = document.createElement('a')
  a.href = url; a.download = `${name.replace(/[\\/:*?"<>|]/g, ' ')}.xlsx`; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast(L('Файл Excel скачан', 'Excel файлы жүктелді', 'Excel file downloaded'))
}

/** Columns of the exported list: title and value. */
export type Cols<T> = [string, (r: T) => Val][]
export const listSheet = <T,>(name: string, rows: T[], cols: Cols<T>): Sheet => ({ name, head: cols.map(c => c[0]), rows: rows.map(r => cols.map(c => c[1](r))) })

/** «Excel» button in the title row. */
export const ExcelBtn = ({ doc, disabled }: { doc: () => Doc; disabled?: boolean }) => (
  <Btn disabled={disabled} className="disabled:opacity-40" onClick={() => saveExcel(doc())}><Icon name="download" size={17} />Excel</Btn>
)
/** Exports a list as it is on the screen: the same filters and sorting, all its pages. */
export function ExcelList<T>({ name, rows, columns, cols, more = [] }: { name: string; rows: T[]; columns: Column<T>[]; cols: Cols<T>; more?: Sheet[] }) {
  const { get } = useQuery()
  return <ExcelBtn disabled={!rows.length && !more.length} doc={() => ({ name: `${name} ${SM.TODAY}`, sheets: [listSheet(name, sortRows(rows, columns, get('sort')), cols), ...more] })} />
}
/** Last column of a list: exports one row with its products. */
export function excelColumn<T>(doc: (r: T) => Doc): Column<T> {
  return { id: 'excel', title: 'Excel', right: true, cell: r => (
    <button type="button" aria-label={`${L('Скачать в Excel', 'Excel-ге жүктеу', 'Download to Excel')}: ${doc(r).name}`} onClick={e => { e.stopPropagation(); saveExcel(doc(r)) }}
      className="-my-1 inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-brand-050 hover:text-brand"><Icon name="download" size={18} /></button>) }
}
