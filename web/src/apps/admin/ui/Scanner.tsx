import { useEffect, useRef, useState } from 'react'
import { L } from '../../../sm/useSM'
import { beep } from '../../../ui/beep'
import { Icon } from '../../../ui/Icon'

/** The scanner works as a keyboard: it types the barcode and presses Enter. Digits typed outside other fields land here too.
 *  `onRead` returns the error to show, or '' when the scan counted. `demo` is the barcode the demo button scans. */
export function Scanner({ onRead, demo, paused }: { onRead: (code: string) => string; demo?: string; paused: boolean }) {
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (paused) return
    ref.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (/^\d$/.test(e.key) && !(e.target instanceof HTMLInputElement)) ref.current?.focus({ preventScroll: true }) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [paused])
  const read = (c: string) => {
    if (!c) return
    const e = onRead(c)
    setCode(''); setErr(e)
    if (!e) beep()
  }
  return (
    <div>
      <form onSubmit={e => { e.preventDefault(); read(code.trim()) }} className="flex h-14 items-center gap-3 rounded-2xl border-2 border-brand bg-white px-5">
        <Icon name="barcode" size={24} className="text-brand" />
        <input ref={ref} inputMode="numeric" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder={L('Сканируйте штрихкод', 'Штрихкодты сканерлеңіз', 'Scan a barcode')} aria-label={L('Штрихкод', 'Штрихкод', 'Barcode')}
          className="min-w-0 flex-1 text-[17px] font-medium tabular-nums outline-none placeholder:font-normal placeholder:text-muted" />
        {demo && <button type="button" onClick={() => { read(demo); ref.current?.focus() }} className="text-[13px] text-muted hover:text-ink">{L('Демо: сканировать', 'Демо: сканерлеу', 'Demo: scan')}</button>}
      </form>
      {err && <p role="alert" className="px-5 pt-2 text-[14px] font-medium text-[#D92D20]">{err}</p>}
    </div>
  )
}
