import { SM } from '../sm'

type Props = { name: string; size?: number; stroke?: number; className?: string }

/** Line icons from the prototype's icon set (24×24, stroke = currentColor). */
export function Icon({ name, size = 18, stroke = 1.8, className }: Props) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}
      dangerouslySetInnerHTML={{ __html: SM.icons[name] ?? SM.icons.box }} />
  )
}
