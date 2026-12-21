import { SM } from '../sm'
import { Icon } from './Icon'

/** Product photo, or a neat brand-coloured placeholder (as SM.pimg in the prototype). */
export function ProductImg({ p, className = '' }: { p: any; className?: string }) {
  const src = SM.photo(p.img || p.id)
  if (src) return <img src={src} alt="" loading="lazy" className={`size-full object-contain ${className}`} />
  const b = SM.brand(p.brand), c = SM.cat(p.cat)
  return (
    <div className={`flex size-full flex-col items-center justify-center gap-1 text-[10px] font-bold ${className}`} style={{ color: b.color }}>
      <Icon name={c.ic} size={30} stroke={1.5} /><span>{b.name}</span>
    </div>
  )
}
