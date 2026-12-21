import type { ReactNode } from 'react'
import { BackButton } from '../../ui/Button'

/** Screen header: optional back button, centred title, optional right actions. Sticky under the status bar. */
export function ScreenHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="sticky top-0 z-20 bg-white/95 pt-[50px] backdrop-blur">
      <div className="flex h-11 items-center px-2">
        <div className="w-12">{onBack && <BackButton onClick={onBack} />}</div>
        <h2 className="flex-1 truncate text-center text-[17px] font-semibold">{title}</h2>
        <div className="flex w-12 justify-end">{right}</div>
      </div>
    </div>
  )
}
