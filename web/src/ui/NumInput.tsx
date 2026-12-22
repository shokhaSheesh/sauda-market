import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react'
import { SM } from '../sm'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & { value: string; onChange: (digits: string) => void; max?: number }

/** Whole-number field with spaces between thousands («274 000»). `value` and `onChange` are plain digits; the cursor stays where the person types. */
export function NumInput({ value, onChange, max = 9, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null), caret = useRef<number | null>(null)
  const text: string = value ? SM.num(Number(value)) : ''
  useLayoutEffect(() => {
    const el = ref.current, left = caret.current
    if (!el || left == null) return
    caret.current = null
    if (document.activeElement !== el) return
    let at = 0
    for (let n = 0; at < el.value.length && n < left; at++) if (/\d/.test(el.value[at])) n++
    el.setSelectionRange(at, at)
  })
  return (
    <input ref={ref} inputMode="numeric" value={text} {...rest} onChange={e => {
      const el = e.target, pos = el.selectionStart ?? el.value.length
      let before = el.value.slice(0, pos).replace(/\D/g, ''), after = el.value.slice(pos).replace(/\D/g, '')
      // a deleted space deletes the digit next to it
      if (before + after === value && el.value.length < text.length) {
        if ((e.nativeEvent as InputEvent).inputType === 'deleteContentForward') after = after.slice(1)
        else before = before.slice(0, -1)
      }
      const d = (before + after).slice(0, max)
      caret.current = Math.min(before.length, max)
      onChange(d && String(Number(d)))
    }} />
  )
}
