import { L } from '../../sm/useSM'

/** «Хит» flame badge: on product cards and the product page photo. */
export function HitBadge() {
  return (
    <span className="flex items-center gap-0.5 rounded-md bg-[#FFB800] px-1.5 py-0.5 text-[11px] font-bold leading-4 text-[#3D2800]">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2.5s.9 3.2-1.4 5.7C9.6 11 8 12.6 8 15.3a4.5 4.5 0 0 0 9 0c0-1.6-.6-2.7-.6-2.7s2.6 1.2 2.6 4.4A7 7 0 0 1 5 17c0-4.8 3.4-6.9 5.5-9.4 2-2.4 3-5.1 3-5.1Z" /></svg>
      {L('Хит', 'Хит', 'Hit')}
    </span>
  )
}
