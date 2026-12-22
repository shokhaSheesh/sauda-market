import { useEffect } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Qr } from '../../ui/Brand'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { beep } from '../../ui/beep'
import { activateShop, presentQr, qrSeed } from './activation'

/** The agent's QR for one shop, big enough for the owner's camera, with what the owner has to do.
 *  Turns into a success state when the shop is activated (from the shop app or by the demo button). */
export function QrSheet({ shopId, onClose }: { shopId: string; onClose: () => void }) {
  const SM = useSM()
  const done = !SM.isLead(shopId)
  useEffect(() => { presentQr(shopId) }, [shopId])
  const steps = [
    L('Скачивает приложение Sauda', 'Sauda қосымшасын жүктейді', 'Downloads the Sauda app'),
    L('Нажимает «Сканировать QR агента»', '«Агент QR-ын сканерлеу» басады', 'Taps “Scan the agent’s QR”'),
    L('Проверяет данные и активирует магазин', 'Деректерді тексеріп, дүкенді белсендіреді', 'Checks the details and activates the shop'),
  ]
  return (
    <Sheet title={L('QR для владельца', 'Иесіне арналған QR', 'QR for the owner')} onClose={onClose}
      footer={done
        ? <Button onClick={onClose}>{L('Готово', 'Дайын', 'Done')}</Button>
        : <button type="button" onClick={() => { beep(); activateShop(shopId) }} className="h-10 w-full text-[14px] font-medium text-muted hover:text-ink">{L('Демо: владелец отсканировал', 'Демо: иесі сканерледі', 'Demo: the owner scanned it')}</button>}>
      <div className="flex flex-col items-center pb-2 pt-1">
        <b className="text-center text-[17px] font-semibold">{SM.nm(SM.shop(shopId).name)}</b>
        <span className="relative mt-3 block size-[220px] rounded-2xl border border-line p-3">
          <span className={`block size-full transition-opacity ${done ? 'opacity-20' : ''}`}><Qr seed={qrSeed(shopId)} size={194} /></span>
          {done && <span className="absolute inset-0 grid place-items-center"><span className="grid size-16 place-items-center rounded-full bg-[#16A34A] text-white"><Icon name="check" size={34} stroke={3} /></span></span>}
        </span>
        {done ? (
          <p className="mt-4 text-center text-[15px] font-semibold text-[#16A34A]">{L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated')}</p>
        ) : (
          <ol className="mt-4 w-full space-y-2.5">
            {steps.map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-[14px]">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-050 text-[12px] font-bold text-brand">{i + 1}</span>{t}
              </li>
            ))}
          </ol>
        )}
      </div>
    </Sheet>
  )
}
