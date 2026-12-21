import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { GALLERY } from '../../sm/gallery'
import { Icon } from '../../ui/Icon'
import { ProductImg } from '../../ui/ProductImg'

/** All photos of a product: main photo first, then gallery extras. */
export const photosOf = (p: any): string[] => {
  const main = SM.photo(p.img || p.id)
  return [...(main ? [main] : []), ...(GALLERY[p.id] || [])]
}

/** Horizontal snap carousel. Swipe (touch / trackpad), arrows on hover, keyboard ←/→. Tracks the visible index. */
function Strip({ srcs, index, onIndex, render, className = '' }: {
  srcs: string[]; index: number; onIndex: (i: number) => void; render: (src: string, i: number) => ReactNode; className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const go = (i: number, smooth = true) => {
    const el = ref.current; if (!el) return
    const n = Math.max(0, Math.min(srcs.length - 1, i))
    el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
  }
  // follow the index when it changes from outside (e.g. after closing the viewer), not while the user swipes
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (Math.round(el.scrollLeft / el.clientWidth) !== index) go(index, false)
  }, [index]) // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => {
    const el = ref.current; if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== index) onIndex(i)
  }
  const arrow = (dir: -1 | 1) => (
    <button type="button" onClick={e => { e.stopPropagation(); go(index + dir) }} aria-label={dir < 0 ? L('Назад', 'Артқа', 'Previous') : L('Дальше', 'Әрі қарай', 'Next')}
      className={`absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-[0_2px_10px_rgba(0,0,0,.12)] transition-opacity group-hover:opacity-100 disabled:hidden ${dir < 0 ? 'left-2' : 'right-2'}`}
      disabled={dir < 0 ? index === 0 : index === srcs.length - 1}>
      <Icon name="chev-r" size={18} stroke={2.2} className={dir < 0 ? 'rotate-180' : ''} />
    </button>
  )
  return (
    <div className={`group relative ${className}`}>
      <div ref={ref} onScroll={onScroll} tabIndex={0}
        onKeyDown={e => { if (e.key === 'ArrowLeft') go(index - 1); if (e.key === 'ArrowRight') go(index + 1) }}
        className="flex size-full snap-x snap-mandatory overflow-x-auto outline-none [scrollbar-width:none]">
        {srcs.map((s, i) => <div key={s} className="relative size-full shrink-0 snap-center">{render(s, i)}</div>)}
      </div>
      {srcs.length > 1 && <>{arrow(-1)}{arrow(1)}</>}
    </div>
  )
}

/** Product page photo area: swipeable photos + dots; tap opens the full-screen viewer. */
export function Gallery({ p, badges }: { p: any; badges?: ReactNode }) {
  const srcs = photosOf(p)
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  if (!srcs.length) return <div className="relative mx-auto aspect-square w-full max-w-[330px]"><span className="absolute inset-10"><ProductImg p={p} /></span></div>

  return (
    <div className="relative">
      <Strip srcs={srcs} index={i} onIndex={setI} className="mx-auto aspect-square w-full max-w-[330px]"
        render={src => (
          <button type="button" onClick={() => setFull(true)} aria-label={L('Открыть фото', 'Фотоны ашу', 'Open photo')} className="absolute inset-10 cursor-zoom-in">
            <img src={src} alt="" draggable={false} className="size-full object-contain" />
          </button>
        )} />
      {badges && <span className="absolute bottom-3 left-4 flex gap-1.5">{badges}</span>}
      {srcs.length > 1 && (
        <span className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
          {srcs.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-ink' : 'w-1.5 bg-[#D0D2D6]'}`} />)}
        </span>
      )}
      {full && <Viewer srcs={srcs} start={i} title={SM.pname(p)} onClose={k => { setI(k); setFull(false) }} />}
    </div>
  )
}

/** Full-screen photo viewer inside the phone: swipe, counter, thumbnails, Esc to close. */
function Viewer({ srcs, start, title, onClose }: { srcs: string[]; start: number; title: string; onClose: (i: number) => void }) {
  const [i, setI] = useState(start)
  const [key, setKey] = useState(0)   // remount the strip to jump when a thumbnail is tapped
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(i) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [i, onClose])
  const host = document.getElementById('phone-overlay')
  if (!host) return null
  return createPortal(
    <div className="absolute inset-0 flex animate-fade-in flex-col bg-white" role="dialog" aria-label={title}>
      <div className="flex items-center justify-between px-3 pt-[58px]">
        <button type="button" onClick={() => onClose(i)} aria-label={L('Закрыть', 'Жабу', 'Close')} className="grid size-10 place-items-center rounded-full bg-canvas text-ink hover:bg-line">
          <Icon name="x" size={20} />
        </button>
        <span className="text-[15px] font-semibold">{i + 1} / {srcs.length}</span>
        <span className="size-10" />
      </div>
      <Strip key={key} srcs={srcs} index={i} onIndex={setI} className="flex-1"
        render={src => <img src={src} alt="" draggable={false} className="absolute inset-6 size-[calc(100%-48px)] object-contain" />} />
      <div className="flex justify-center gap-2 px-4 pb-9 pt-3">
        {srcs.map((s, k) => (
          <button key={s} type="button" onClick={() => { setI(k); setKey(x => x + 1) }} aria-label={`${k + 1}`}
            className={`relative size-14 overflow-hidden rounded-xl bg-canvas ring-2 transition ${k === i ? 'ring-brand' : 'ring-transparent opacity-60 hover:opacity-100'}`}>
            <img src={s} alt="" className="absolute inset-1.5 size-[calc(100%-12px)] object-contain" />
          </button>
        ))}
      </div>
    </div>,
    host,
  )
}
