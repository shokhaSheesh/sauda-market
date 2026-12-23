import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import type { T3 } from '../../../sm/catalog'
import { Dialog } from '../../../ui/Dialog'
import { canEdit } from '../access'
import { Problem } from '../catalog/SkuFields'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Switch } from '../ui/Switch'
import { Table, type Column } from '../ui/Table'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { LoyaltyTabs } from './Levels'

type Mission = { id: string; t: T3; cb: number; off?: boolean }

/** /admin/loyalty/missions — what a client does once for a reward. The app checks it by itself, so new ones can't be typed in. */
export function Missions() {
  const SM = useSM()
  const { get, set } = useQuery(), [open, setOpen] = useState<Mission | null>(null)
  const paid = (m: Mission): any[] => SM.S.cb.filter((x: any) => x.kind === 'mission' && x.ref === m.id), sum = (m: Mission): number => paid(m).reduce((t, x) => t + x.amt, 0)
  const state = (m: Mission) => (m.off ? L('Выключено', 'Өшірулі', 'Switched off') : L('Действует', 'Қолданыста', 'Active'))
  const q = get('q').trim().toLowerCase(), rows = (SM.MISSIONS as Mission[]).filter(m => (!q || SM.tx(m.t).toLowerCase().includes(q)) && (!get('status') || !!m.off === (get('status') === 'off')))
  const columns: Column<Mission>[] = [
    { id: 'name', title: L('Задание', 'Тапсырма', 'Mission'), sort: m => SM.tx(m.t), cell: m => <span className="font-semibold">{SM.tx(m.t)}</span> },
    { id: 'cb', title: L('Награда', 'Сыйақы', 'Reward'), right: true, sort: m => m.cb, cell: m => SM.money(m.cb) },
    { id: 'n', title: L('Выполнили', 'Орындады', 'Completed'), right: true, sort: m => paid(m).length, cell: m => paid(m).length },
    { id: 'sum', title: L('Начислено', 'Есептелді', 'Credited'), right: true, sort: sum, cell: m => SM.money(sum(m)) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: m => Number(!!m.off), cell: m => <span className={`font-medium ${m.off ? 'text-muted' : 'text-[#16803C]'}`}>{state(m)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Уровни и кешбек', 'Деңгейлер мен кешбэк', 'Tiers and cashback')} actions={<ExcelList name={L('Задания', 'Тапсырмалар', 'Missions')} rows={rows} columns={columns} cols={[
        [L('Задание', 'Тапсырма', 'Mission'), m => SM.tx(m.t)], [L('Награда, ₸', 'Сыйақы, ₸', 'Reward, ₸'), m => m.cb], [L('Выполнили', 'Орындады', 'Completed'), m => paid(m).length], [L('Начислено, ₸', 'Есептелді, ₸', 'Credited, ₸'), sum], [L('Статус', 'Күйі', 'Status'), state]]} />} />
      <LoyaltyTabs value="missions" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Задание', 'Тапсырма', 'Mission')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', L('Действует', 'Қолданыста', 'Active')], ['off', L('Выключено', 'Өшірулі', 'Switched off')]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={m => m.id} onRow={canEdit('loyalty') ? setOpen : undefined} empty={L('Заданий не найдено', 'Тапсырма табылмады', 'No missions found')} />
      {open && <MissionDialog m={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

function MissionDialog({ m, onClose }: { m: Mission; onClose: () => void }) {
  const SM = useSM()
  const [cb, setCb] = useState(String(m.cb)), [off, setOff] = useState(!!m.off), [tried, setTried] = useState(false)
  const save = () => {
    setTried(true)
    if (!+cb) return
    SM.S.club = { ...SM.S.club, missions: { ...SM.S.club.missions, [m.id]: { cb: +cb, off } } }
    SM.save(); savedToast(); onClose()
  }
  return (
    <Dialog title={L('Задание', 'Тапсырма', 'Mission')} onClose={onClose} footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <div className="flex flex-col gap-2.5">
        <p className="text-[15px]">{SM.tx(m.t)}</p>
        <div><TextField autoFocus numeric label={L('Награда кешбеком, ₸', 'Кешбэк сыйақысы, ₸', 'Cashback reward, ₸')} value={cb} onChange={setCb} onEnter={save} /><Problem>{tried && !+cb && L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')}</Problem></div>
        <p className="px-1 text-[13px] text-muted">{L('На старших уровнях награда умножается, см. вкладку «Уровни».', 'Жоғары деңгейлерде сыйақы көбейеді, «Деңгейлер» қойындысын қараңыз.', 'Higher tiers multiply the reward, see the Tiers tab.')}</p>
        <Switch label={L('Действует', 'Қолданыста', 'Active')} on={!off} onChange={v => setOff(!v)} />
      </div>
    </Dialog>
  )
}
