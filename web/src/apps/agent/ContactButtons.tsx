import { L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { toast } from '../../ui/Toast'

/** Call the owner / open the outlet in 2GIS: two equal buttons (visit and client cards). */
export function ContactButtons({ phone }: { phone?: string }) {
  const btn = 'flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-canvas text-[14px] font-medium hover:bg-line'
  return (
    <div className="mt-2 flex gap-2">
      <a href={`tel:${(phone || '').replace(/[^+\d]/g, '')}`} className={btn}><Icon name="phone" size={16} />{L('Позвонить', 'Қоңырау', 'Call')}</a>
      <button type="button" onClick={() => toast(L('Открываем маршрут в 2ГИС', '2ГИС-те маршрут ашылуда', 'Opening the route in 2GIS'))} className={btn}><Icon name="route" size={16} />{L('2ГИС', '2ГИС', '2GIS')}</button>
    </div>
  )
}
