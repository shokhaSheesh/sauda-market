import { useSM, L } from '../../sm/useSM'
import { EmptyState } from '../../ui/EmptyState'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { notifs, markRead, markAllRead } from './notifData'

/** Double check mark for "read all". */
function ReadAllIcon() {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12.5l4.5 4.5L15 8.5" /><path d="M11.5 16l1 1L21 8.5" />
    </svg>
  )
}

/** /shop/notif: today / yesterday / earlier. No icons: unread rows get a blue dot and a tinted background.
 *  Tapping a row marks it read and opens it; the double-check in the header reads everything. */
export function Notifications({ onBack, onGo }: { onBack: () => void; onGo: (to: string) => void }) {
  useSM()
  return <NotificationsView rows={notifs()} onRead={markRead} onReadAll={markAllRead} onBack={onBack} onGo={onGo} />
}

export type Notif = { id: string; day: number; tm: string; t: string; d: string; to?: string; u: boolean }

/** The list itself, shared with the agent/courier app. */
export function NotificationsView({ rows, onRead, onReadAll, onBack, onGo }: {
  rows: Notif[]; onRead: (id: string) => void; onReadAll: () => void; onBack: () => void; onGo: (to: string) => void
}) {
  const unread = rows.filter(n => n.u).length
  const groups = ([
    [0, L('Сегодня', 'Бүгін', 'Today')],
    [1, L('Вчера', 'Кеше', 'Yesterday')],
    [2, L('Ранее', 'Бұрын', 'Earlier')],
  ] as const).map(([day, title]) => ({ title, items: rows.filter(r => r.day === day) })).filter(g => g.items.length)

  return (
    <div className="flex min-h-full flex-col bg-canvas pb-8">
      <ScreenHeader title={L('Уведомления', 'Хабарламалар', 'Notifications')} onBack={onBack}
        right={unread > 0 && (
          <button onClick={() => { onReadAll(); toast(L('Все прочитаны', 'Барлығы оқылды', 'All read')) }}
            aria-label={L('Прочитать все', 'Барлығын оқу', 'Mark all read')}
            className="grid size-9 place-items-center rounded-full text-brand hover:bg-canvas"><ReadAllIcon /></button>
        )} />

      {!rows.length && <EmptyState title={L('Пока тихо', 'Әзірге тыныш', 'All quiet')} />}

      {groups.map(g => (
        <section key={g.title}>
          <h3 className="mx-4 mb-2 mt-5 text-[13px] font-semibold uppercase tracking-wide text-muted">{g.title}</h3>
          <div className="mx-4 overflow-hidden rounded-2xl bg-white">
            {g.items.map((n, i) => (
              <button key={n.id} onClick={() => { if (n.u) onRead(n.id); if (n.to) onGo(n.to) }}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${n.u ? 'bg-brand-050/60' : ''} ${i ? 'border-t border-line' : ''}`}>
                <span className="min-w-0 flex-1">
                  <b className={`block text-[15px] leading-snug ${n.u ? 'font-semibold' : 'font-medium'}`}>{n.t}</b>
                  <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">{n.d}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-2 pt-0.5">
                  <span className="text-[12px] text-muted">{n.tm}</span>
                  {n.u && <i className="size-2.5 rounded-full bg-brand" aria-label={L('новое', 'жаңа', 'new')} />}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
