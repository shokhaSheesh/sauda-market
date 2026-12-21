import type { ReactNode } from 'react'

/** One general empty-state illustration used on every empty screen: an open, empty box with a few sparkles.
 *  Flat style in the brand blues, 200×160, drawn by hand so it stays crisp. */
const B = '#1D5BE8', B2 = '#8FB0F5', B3 = '#D6E2FB', BG = '#EEF3FF', GOLD = '#FFB800'

const Spark = ({ x, y, r = 6, c = GOLD }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={c} />
)

export function EmptyArt({ size = 200 }: { size?: number }) {
  const k = { stroke: B, strokeWidth: 4.5, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 200 160" width={size} height={size * .8} aria-hidden="true">
      <circle cx="100" cy="78" r="64" fill={BG} />
      <ellipse cx="100" cy="141" rx="50" ry="5" fill={B3} />
      {/* back flaps */}
      <path d="M54 62 100 44 90 26 44 44z" fill="#fff" {...k} />
      <path d="M100 44 146 62 156 44 110 26z" fill="#fff" {...k} />
      {/* inside of the box */}
      <path d="M54 62 100 44 146 62 100 80z" fill="#BFD0F7" {...k} />
      {/* body */}
      <path d="M54 62 100 80v50L54 112z" fill={B3} {...k} />
      <path d="M146 62 100 80v50l46-18z" fill="#fff" {...k} />
      {/* front flaps, folded outwards */}
      <path d="M54 62 100 80 88 96 40 78z" fill="#fff" {...k} />
      <path d="M146 62 100 80 112 96 160 78z" fill="#fff" {...k} />
      {/* label on the box */}
      <path d="M114 100l20-8" stroke={B2} strokeWidth="5" strokeLinecap="round" />
      <Spark x={100} y={14} r={7} />
      <Spark x={150} y={22} r={4.5} c={B2} />
      <Spark x={46} y={26} r={4} c={B2} />
      <circle cx="168" cy="104" r="3.5" fill={B2} />
      <circle cx="32" cy="102" r="2.5" fill={B2} />
    </svg>
  )
}

/** Centered illustration + title + text. `actions` render pinned at the bottom of the screen (CTA rule). */
export function EmptyState({ title, text, actions, bottom = 0, className = '' }: {
  title: string; text?: ReactNode; actions?: ReactNode; bottom?: number; className?: string
}) {
  return (
    <div className={`flex flex-1 flex-col ${className}`}>
      <div className="flex flex-1 flex-col items-center justify-center px-10 py-10 text-center">
        <EmptyArt />
        <b className="mt-3 text-[19px] font-semibold tracking-[-0.2px]">{title}</b>
        {text && <p className="mt-1.5 max-w-[280px] text-[14px] leading-5 text-muted">{text}</p>}
      </div>
      {actions && <div className="sticky flex flex-col gap-2 bg-white px-4 pb-3 pt-3" style={{ bottom }}>{actions}</div>}
    </div>
  )
}
