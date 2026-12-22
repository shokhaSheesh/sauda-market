import { ProductImg } from './ProductImg'

/** Small square product photo for list rows (ProductImg alone always fills its parent). */
export function ProductThumb({ p }: { p: any }) {
  return (
    <span className="relative block size-14 shrink-0 overflow-hidden rounded-xl bg-[#F6F7F9]">
      <span className="absolute inset-1"><ProductImg p={p} className="mix-blend-multiply" /></span>
    </span>
  )
}
