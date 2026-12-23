import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { whName } from '../../../sm/warehouses'
import { Icon } from '../../../ui/Icon'
import { NumInput } from '../../../ui/NumInput'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { signed } from '../supply/supplyData'
import { Btn, Card, PageHead, useBack } from '../ui/Page'
import { PickList } from '../ui/PickList'
import { RadioList } from '../ui/RadioList'
import { Scanner } from '../ui/Scanner'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { curWh, myOpenWhs } from '../ui/Warehouse'
import { saveCor } from './correctionData'
import { countedIn } from './inventoryData'
import { inCells } from './stockData'

/** /admin/corrections/new?wh=&pid= — add products, type how many there really are, choose the reason. */
export function CorrectionNew() {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/corrections'), { get } = useQuery()
  const [wh, setWh] = useState(() => (myOpenWhs().find(w => w.id === (get('wh') || curWh())) ?? myOpenWhs()[0]).id)
  const [rows, setRows] = useState<{ pid: string; now: string }[]>(() => (SM.prod(get('pid')) ? [{ pid: get('pid'), now: '' }] : []))
  const [why, setWhy] = useState(''), [note, setNote] = useState('')
  const [picking, setPicking] = useState(false), [tried, setTried] = useState(false), [last, setLast] = useState('')
  const have = inCells(wh), was = (pid: string) => have[pid] ?? 0
  const err = (r: { pid: string; now: string }): string => {
    const i = countedIn(wh, [r.pid])
    return i ? `${L('Идёт инвентаризация', 'Түгендеу жүріп жатыр', 'Being counted in')} ${i.id}` : !tried ? '' : !r.now ? L('Укажите количество', 'Санын көрсетіңіз', 'Enter the quantity') : +r.now === was(r.pid) ? L('Количество не меняется', 'Саны өзгермейді', 'The quantity doesn’t change') : ''
  }
  const noteBad = why === 'other' && !note.trim()
  const ready = rows.length > 0 && rows.every(r => r.now && +r.now !== was(r.pid) && !countedIn(wh, [r.pid])) && !!why && !noteBad
  const add = (ids: string[]) => setRows(o => [...o.filter(r => ids.includes(r.pid)), ...ids.filter(id => !o.some(r => r.pid === id)).map(pid => ({ pid, now: '' }))])
  const read = (c: string): string => {
    const p = SM.byCode(c)
    if (!p) return `${c}: ${L('товар не найден', 'тауар табылмады', 'product not found')}`
    setLast(p.id); setRows(o => (o.some(r => r.pid === p.id) ? o : [{ pid: p.id, now: '' }, ...o]))
    return ''
  }
  const save = () => {
    setTried(true)
    const id = ready && saveCor(wh, why, note.trim(), rows.map(r => ({ pid: r.pid, now: +r.now })))
    if (!id) { toast(rows.length ? L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields') : L('Добавьте товары', 'Тауар қосыңыз', 'Add products'), 'error'); return }
    toast(L('Остатки исправлены', 'Қалдықтар түзетілді', 'Stock corrected'))
    nav(`/admin/corrections/${id}`, { replace: true })
  }
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={L('Новая корректировка', 'Жаңа түзету', 'New correction')} actions={<Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <Scanner paused={picking} demo={SM.D.products.find((p: any) => was(p.id) > 0 && !rows.some(r => r.pid === p.id))?.barcode} onRead={read} />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <Card>
          <div className="mb-3"><PickList bare title={L('Товары', 'Тауарлар', 'Products')} value={rows.map(r => r.pid)} onChange={add} onOpen={setPicking} bad={tried && !rows.length}
            items={SM.D.products.map((p: any) => ({ id: p.id, title: SM.pname(p), sub: `${p.barcode} · ${unitN(p.unit, was(p.id))}`, img: <ProductThumb p={p} /> }))} /></div>
          {!rows.length ? <p className={`py-12 text-center text-[14px] ${tried ? 'text-[#D92D20]' : 'text-muted'}`}>{L('Отсканируйте или выберите товары', 'Тауарларды сканерлеңіз немесе таңдаңыз', 'Scan or choose products')}</p> : (
            <table className="w-full text-[14px]">
              <thead><tr className="border-b border-line text-left text-[13px] text-muted">
                <th className={`${th} pl-0`} colSpan={2}>{L('Товар', 'Тауар', 'Product')}</th><th className={th}>{L('Ячейка', 'Ұяшық', 'Cell')}</th><th className={`${th} text-right`}>{L('В системе', 'Жүйеде', 'In the system')}</th>
                <th className={`${th} text-right`}>{L('Должно быть', 'Болуы керек', 'Should be')}</th><th className={`${th} text-right`}>{L('Изменение', 'Өзгеріс', 'Change')}</th><th />
              </tr></thead>
              <tbody>
                {rows.map(r => {
                  const p = SM.prod(r.pid), e = err(r), name: string = SM.pname(p)
                  return (
                    <tr key={r.pid} className={`border-b border-line last:border-b-0 ${last === r.pid ? 'bg-brand-050' : ''}`}>
                      <td className="w-[68px] py-3"><ProductThumb p={p} /></td>
                      <td className={td}>{name}<span className="block text-[13px] tabular-nums text-muted">{p.barcode}</span>{e && <span role="alert" className="block text-[13px] text-[#D92D20]">{e}</span>}</td>
                      <td className={`${td} whitespace-nowrap`}>{SM.cellOf(r.pid, wh) || '—'}</td>
                      <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{unitN(p.unit, was(r.pid))}</td>
                      <td className={`${td} text-right`}><NumInput max={5} value={r.now} aria-label={`${L('Должно быть', 'Болуы керек', 'Should be')}: ${name}`} onChange={v => setRows(o => o.map(x => (x.pid === r.pid ? { ...x, now: v } : x)))} className={`h-10 w-[80px] rounded-[10px] border bg-white text-center font-semibold outline-none focus:border-brand ${e ? 'border-[#D92D20]' : 'border-line'}`} /></td>
                      <td className={`${td} text-right font-medium tabular-nums`}>{r.now && signed(+r.now - was(r.pid))}</td>
                      <td className="text-right"><button type="button" onClick={() => setRows(o => o.filter(x => x.pid !== r.pid))} aria-label={`${L('Убрать', 'Алып тастау', 'Remove')}: ${name}`} className="grid size-9 place-items-center rounded-lg text-muted hover:text-[#D92D20]"><Icon name="x" size={16} /></button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>
        <div className="flex flex-col gap-4">
          <Card><SelectField label={L('Склад', 'Қойма', 'Warehouse')} value={wh} options={myOpenWhs().map((w): [string, string] => [w.id, whName(w.id)])} onPick={x => { setWh(x); setRows(o => o.map(r => ({ ...r, now: '' }))) }} /></Card>
          <Card title={L('Причина', 'Себебі', 'Reason')}>
            <RadioList label={L('Причина', 'Себебі', 'Reason')} value={why} onPick={setWhy} items={dirOptions('correctReasons').map(([id, title]) => ({ id, title }))} />
            {tried && !why && <p role="alert" className="py-1 text-[13px] text-[#D92D20]">{L('Выберите причину', 'Себебін таңдаңыз', 'Choose a reason')}</p>}
            <div className="mt-2"><TextField label={L('Комментарий', 'Түсініктеме', 'Note')} value={note} onChange={setNote} /></div>
            {tried && noteBad && <p role="alert" className="pt-1 text-[13px] text-[#D92D20]">{L('Напишите, что случилось', 'Не болғанын жазыңыз', 'Say what happened')}</p>}
          </Card>
        </div>
      </div>
    </div>
  )
}
