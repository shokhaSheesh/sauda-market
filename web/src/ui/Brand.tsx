import { SM } from '../sm'

/** The Sauda "S-cart" mark */
export function Mark({ h, color = '#fff' }: { h: number; color?: string }) {
  return <svg width={Math.round(h * 397 / 351)} height={h} viewBox="225 337 397 351" fill={color} aria-hidden="true"
    className="block shrink-0" dangerouslySetInnerHTML={{ __html: SM.MARK }} />
}

/** App-icon style square logo */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Sauda Market" className="shrink-0">
      <rect width="64" height="64" rx="15" fill="#0A1C9E" />
      <svg x="10" y="12.5" width="44" height="39" viewBox="225 337 397 351" fill="#fff" dangerouslySetInnerHTML={{ __html: SM.MARK }} />
    </svg>
  )
}

/** Mark + divider + "Sauda Market" wordmark */
export function Lockup({ h, color = '#fff', className = '' }: { h: number; color?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center leading-none ${className}`} style={{ gap: h * 0.3, color }}>
      <Mark h={h} color="currentColor" />
      <i className="w-[1.5px] self-stretch bg-current opacity-55" style={{ margin: `${h * 0.08}px 0` }} />
      <span className="relative text-left font-extrabold tracking-[-0.3px]" style={{ fontSize: h * 0.42, lineHeight: 0.96, fontFamily: 'Montserrat, Inter, sans-serif' }}>
        Sauda<br />Market
        <sup className="absolute top-0 font-bold" style={{ right: -h * 0.3, fontSize: h * 0.14 }}>™</sup>
      </span>
    </span>
  )
}

/** Deterministic demo QR code */
export function Qr({ seed, size }: { seed: string; size: number }) {
  return <span className="block size-full [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: SM.qr(seed, size) }} />
}
