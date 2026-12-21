import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/* Minimal toast: toast('text') from anywhere, <Toaster/> renders it once in the shell. */
let push: (msg: string) => void = () => {}
export const toast = (msg: string) => push(msg)

export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    let t: number | undefined
    push = m => { setMsg(m); clearTimeout(t); t = window.setTimeout(() => setMsg(null), 2600) }
    return () => clearTimeout(t)
  }, [])
  if (!msg) return null
  // inside the phone when there is one (top, under the status bar), otherwise at the top of the window
  const host = document.getElementById('phone-overlay')
  const box = (
    <div role="status" className={`${host ? 'absolute top-[54px] z-[60]' : 'fixed top-6 z-50'} left-1/2 w-max max-w-[calc(100%-32px)] -translate-x-1/2 animate-[toast-in_.25s_ease-out] rounded-xl bg-ink/95 px-4 py-3 text-center text-sm font-medium text-white shadow-lg`}>
      {msg}
    </div>
  )
  return host ? createPortal(box, host) : box
}
