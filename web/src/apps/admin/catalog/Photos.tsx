import { useRef, useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { toast } from '../../../ui/Toast'

/** A copy of up to `max` px, so that photos fit the browser's storage. Transparent backgrounds stay transparent. */
async function small(f: File, max: number): Promise<string> {
  const img = await createImageBitmap(f), k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas'), x = c.getContext('2d')!
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  x.drawImage(img, 0, 0, c.width, c.height)
  const webp = c.toDataURL('image/webp', .82)
  if (webp.startsWith('data:image/webp')) return webp
  x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height) // Safari can't write WebP
  return c.toDataURL('image/jpeg', .82)
}
/** Saves the chosen files and returns the photos' keys. */
export async function takePhotos(files: Iterable<File>, max = 640): Promise<string[]> {
  const keys: string[] = []
  for (const f of files) {
    try {
      const k: string = SM.addPhoto(await small(f, max))
      if (!k) { toast(L('В браузере закончилось место для фото', 'Браузерде фотоға орын қалмады', 'The browser has no room for more photos'), 'error'); break }
      keys.push(k)
    } catch { toast(`${L('Не удалось открыть', 'Ашылмады', 'Couldn’t open')} ${f.name}`, 'error') }
  }
  return keys
}

export function PhotoInput({ label, className, onPick, max, children }: { /** one picture, up to this many px; without it several product photos */ max?: number; label: string; className: string; onPick: (keys: string[]) => void; children: React.ReactNode }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" aria-label={label} onClick={() => ref.current?.click()} className={className}>{children}</button>
      <input ref={ref} type="file" accept="image/*" multiple={!max} hidden onChange={async e => { const l = [...e.target.files ?? []]; e.target.value = ''; const k = await takePhotos(l, max); if (k.length) onPick(k) }} />
    </>
  )
}

/** Photos in the order the client sees them. The first is the main one: a click on another makes it main. Files can be dropped here. */
export function Photos({ photos, onChange }: { photos: string[]; onChange: (add: string[], next?: string[]) => void }) {
  const [over, setOver] = useState(false)
  return (
    <div onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={async e => { e.preventDefault(); setOver(false); const k = await takePhotos([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); if (k.length) onChange(k) }}
      className={`grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2 rounded-xl ${over ? 'ring-2 ring-brand' : ''}`}>
      {photos.map((k, i) => (
        <span key={k} className="group relative aspect-square overflow-hidden rounded-xl bg-[#F6F7F9]">
          <button type="button" disabled={!i} onClick={() => onChange([], [k, ...photos.filter(x => x !== k)])} aria-label={i ? L('Сделать главным', 'Басты ету', 'Make it the main photo') : L('Главное фото', 'Басты фото', 'Main photo')} className="absolute inset-0 disabled:cursor-default">
            <img src={SM.photo(k) ?? ''} alt="" className="absolute inset-1.5 size-[calc(100%-12px)] object-contain mix-blend-multiply" />
            <span className={`absolute inset-x-0 bottom-0 bg-white/90 py-0.5 text-center text-[11px] ${i ? 'text-brand opacity-0 group-hover:opacity-100 group-focus-within:opacity-100' : 'text-muted'}`}>{i ? L('Сделать главным', 'Басты ету', 'Make main') : L('Главное', 'Басты', 'Main')}</span>
          </button>
          <button type="button" onClick={() => onChange([], photos.filter(x => x !== k))} aria-label={L('Удалить фото', 'Фотоны жою', 'Delete the photo')} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white text-muted shadow hover:text-[#D92D20]"><Icon name="x" size={13} /></button>
        </span>
      ))}
      <PhotoInput label={L('Добавить фото', 'Фото қосу', 'Add photos')} onPick={k => onChange(k)} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#C4C6CC] text-[12px] text-muted hover:border-brand hover:text-brand">
        <Icon name="camera" size={20} />{L('Добавить', 'Қосу', 'Add')}
      </PhotoInput>
    </div>
  )
}
