import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

/* Minimal toast: toast('text') from anywhere, <Toaster/> renders it once in the shell. */
type Kind = 'ok' | 'error'
let push: (msg: string, kind: Kind) => void = () => {}
export const toast = (msg: string, kind: Kind = 'ok') => push(msg, kind)

export function Toaster() {
  const [t, setT] = useState<{ msg: string; kind: Kind; n: number } | null>(null)
  useEffect(() => {
    let timer: number | undefined, n = 0
    push = (msg, kind) => { setT({ msg, kind, n: ++n }); clearTimeout(timer); timer = window.setTimeout(() => setT(null), 2600) }
    return () => clearTimeout(timer)
  }, [])
  if (!t) return null
  // phone apps: inside the phone, under the status bar
  const host = document.getElementById('phone-overlay')
  if (host) return createPortal(
    <div role="status" className="absolute left-1/2 top-[54px] z-[60] w-max max-w-[calc(100%-32px)] -translate-x-1/2 animate-[toast-in_.25s_ease-out] rounded-xl bg-ink/95 px-4 py-3 text-center text-sm font-medium text-white shadow-lg">{t.msg}</div>, host)
  // admin panel: top right corner; `key` replays the animation for a repeated message
  return (
    <div key={t.n} role="status" className="pointer-events-none fixed right-8 top-[72px] z-[95] flex max-w-[380px] animate-fade-in items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-[14px] font-medium shadow-xl ring-1 ring-black/5">
      <Icon name={t.kind === 'ok' ? 'check-c' : 'alert'} size={19} className={`shrink-0 ${t.kind === 'ok' ? 'text-[#16803C]' : 'text-[#D92D20]'}`} />{t.msg}
    </div>
  )
}
