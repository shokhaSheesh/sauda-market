import { useSyncExternalStore } from 'react'
import { SM } from '.'

/* Re-render React when the shared demo state, language or stock changes (the prototype's event bus). */
let version = 0
const subs = new Set<() => void>()
for (const ev of ['state', 'lang', 'stock']) SM.on(ev, () => { version++; subs.forEach(f => f()) })

const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb) } }

export function useSM() {
  useSyncExternalStore(subscribe, () => version)
  return SM
}

/** L('рус', 'қаз', 'eng') — string in the current language */
export const L = (ru: string, kk?: string, en?: string): string => SM.L(ru, kk, en)
