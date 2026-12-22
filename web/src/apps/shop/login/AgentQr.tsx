import { useEffect, useRef, useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Qr } from '../../../ui/Brand'
import { qrSeed, scannedShop } from '../../agent/activation'
import { beep } from '../../../ui/beep'

type Props = { onBack: () => void; onFound: () => void; onPhone: () => void }

/** Redesign step 4: full-screen camera, corner brackets, one hint line (Trust Wallet / Fuse).
 *  Demo: the agent's QR is "recognised" after ~2 s, the frame confirms, then the shop opens. */
export function AgentQr({ onBack, onFound, onPhone }: Props) {
  const [found, setFound] = useState(false)
  const [torch, setTorch] = useState(false)
  const next = useRef(onFound); next.current = onFound   // keep timers stable across re-renders
  useEffect(() => {
    const a = setTimeout(() => { beep(); setFound(true) }, 1900)
    const b = setTimeout(() => next.current(), 2500)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])

  const photo = SM.photo('shelf')
  const corner = 'absolute size-12 border-[4px] transition-colors duration-300'
  const tone = found ? 'border-[#34C759]' : 'border-white'
  const round = (pos: string) => `${corner} ${tone} ${pos}`

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-black text-white">
      {/* "camera" feed */}
      {photo && <img src={photo} alt="" className={`absolute inset-0 size-full object-cover blur-[2px] transition-[filter] duration-300 ${torch ? 'brightness-[.8]' : 'brightness-[.45]'}`} />}

      {/* top bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-[58px]">
        <button onClick={onBack} aria-label={L('Закрыть', 'Жабу', 'Close')} className="grid size-10 place-items-center rounded-full bg-black/40 backdrop-blur">
          <Icon name="x" size={20} />
        </button>
        <b className="text-[17px] font-semibold">{L('QR агента', 'Агент QR-ы', 'Agent QR')}</b>
        <button onClick={() => setTorch(t => !t)} aria-label={L('Фонарик', 'Шам', 'Flashlight')} aria-pressed={torch}
          className={`grid size-10 place-items-center rounded-full backdrop-blur ${torch ? 'bg-white text-black' : 'bg-black/40'}`}>
          <Icon name="zap" size={19} />
        </button>
      </div>

      {/* scan frame */}
      <div className="relative z-10 mx-auto mt-24 size-[240px]">
        <span className={`absolute inset-6 grid place-items-center rounded-xl bg-white p-2 transition-opacity duration-300 ${found ? 'opacity-100' : 'opacity-80'}`}>
          <Qr seed={qrSeed(scannedShop())} size={150} />
        </span>
        <i className={round('left-0 top-0 rounded-tl-3xl border-b-0 border-r-0')} />
        <i className={round('right-0 top-0 rounded-tr-3xl border-b-0 border-l-0')} />
        <i className={round('bottom-0 left-0 rounded-bl-3xl border-r-0 border-t-0')} />
        <i className={round('bottom-0 right-0 rounded-br-3xl border-l-0 border-t-0')} />
        {found && (
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#34C759] shadow-lg">
            <Icon name="check" size={28} stroke={2.6} />
          </span>
        )}
      </div>

      {/* one hint line */}
      <p className="relative z-10 mt-8 px-10 text-center text-[15px] font-medium text-white/90">
        {found
          ? L('QR распознан', 'QR танылды', 'QR recognised')
          : L('Наведите камеру на QR в телефоне агента', 'Камераны агент телефонындағы QR-ға бағыттаңыз', 'Point the camera at the QR on the agent’s phone')}
      </p>

      {/* fallback */}
      <button onClick={onPhone} className="relative z-10 mx-auto mb-10 mt-auto rounded-full bg-white/15 px-5 py-3 text-sm font-semibold backdrop-blur">
        {L('Войти по номеру телефона', 'Телефон нөмірімен кіру', 'Sign in with phone number')}
      </button>
    </div>
  )
}
