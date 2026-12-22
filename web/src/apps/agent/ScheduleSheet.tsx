import { useState } from 'react'
import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { MonthCalendar } from '../../ui/MonthCalendar'
import { daySlots, visits, type Visit } from './agentData'

/** Pick a day and a time for a visit (new or moved). Times already taken that day are greyed out. */
export function ScheduleSheet({ visit, onClose, onSave }: { visit?: Visit; onClose: () => void; onSave: (date: string, time: string) => void }) {
  const [date, setDate] = useState(visit?.date ?? SM.TODAY)
  const [time, setTime] = useState(visit?.time ?? '')
  const slots = daySlots(date, visit?.id)
  const ok = slots.some(s => s.time === time && s.free)
  const marks = new Set(visits().map(v => v.date))
  return (
    <Sheet title={visit ? L('Перенести визит', 'Сапарды ауыстыру', 'Move the visit') : L('Новый визит', 'Жаңа сапар', 'New visit')} onClose={onClose}
      footer={<Button disabled={!ok} onClick={() => onSave(date, time)}>
        {visit ? L('Перенести', 'Ауыстыру', 'Move') : L('Запланировать', 'Жоспарлау', 'Schedule')}{ok && ` · ${SM.date(date)}, ${time}`}
      </Button>}>
      <MonthCalendar value={date} onPick={setDate} marks={marks} min={SM.TODAY} />
      <b className="block pb-2 pt-4 text-[15px] font-semibold">{L('Время', 'Уақыты', 'Time')}</b>
      <div className="grid grid-cols-4 gap-2 pb-1">
        {slots.map(s => (
          <button key={s.time} type="button" disabled={!s.free} aria-pressed={s.time === time} onClick={() => setTime(s.time)}
            className={`h-10 rounded-[10px] text-[14px] font-medium tabular-nums disabled:text-[#C4C6CC] disabled:line-through ${s.time === time && s.free ? 'bg-brand text-white' : 'bg-canvas enabled:hover:bg-line'}`}>{s.time}</button>
        ))}
      </div>
    </Sheet>
  )
}
