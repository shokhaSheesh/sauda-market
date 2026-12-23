import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { addReview, reviewsOf, reviewTags, type Review } from './reviewData'

export const STAR = 'm12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z'

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d={STAR} fill={i <= Math.round(value) ? '#FFB800' : '#E2E4E8'} /></svg>
      ))}
    </span>
  )
}

export const reviewsWord = (n: number) => {
  if (L('ru', 'kk', 'en') === 'kk') return 'пікір'
  if (L('ru', 'kk', 'en') === 'en') return n === 1 ? 'review' : 'reviews'
  const a = n % 10, b = n % 100
  return a === 1 && b !== 11 ? 'отзыв' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'отзыва' : 'отзывов'
}

/** Big average + stars + count, and 5→1 distribution bars. */
function Summary({ r }: { r: ReturnType<typeof reviewsOf> }) {
  const SM = useSM()
  const max = Math.max(...r.dist)
  return (
    <div className="flex items-center gap-5">
      <div className="flex w-[92px] shrink-0 flex-col items-center">
        <b className="text-[40px] font-bold leading-[44px] tracking-[-1px]">{SM.num(r.avg, 1)}</b>
        <Stars value={r.avg} size={13} />
        <span className="mt-1 text-[12px] text-muted">{SM.num(r.count)} {reviewsWord(r.count)}</span>
      </div>
      <div className="flex-1 space-y-1">
        {r.dist.map((n, i) => (
          <div key={i} className="flex items-center gap-2 text-[12px] text-muted">
            <span className="w-2.5 text-right">{5 - i}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas"><span className="block h-full rounded-full bg-[#FFB800]" style={{ width: `${max ? (100 * n) / max : 0}%` }} /></span>
            <span className="w-7 text-right">{n}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Item({ x }: { x: Review }) {
  const SM = useSM()
  return (
    <div className="border-t border-line py-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-[13px] font-semibold text-ink">
          {x.shop.replace(/^[^«]*«/, '').slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[14px] font-semibold">{x.mine ? L('Ваш отзыв', 'Сіздің пікіріңіз', 'Your review') : x.shop}</b>
          <span className="flex items-center gap-1 text-[12px] text-muted">
            {x.city} · {SM.date(x.date)}{x.st !== 'on' && <span className="text-[#A35A00]">· {x.st === 'wait' ? L('На проверке', 'Тексерілуде', 'Being checked') : L('Не опубликован', 'Жарияланбады', 'Not published')}</span>}
          </span>
        </span>
        <Stars value={x.rating} size={12} />
      </div>
      {x.text && <p className="pt-2.5 text-[14px] leading-[20px] text-ink/90">{x.text}</p>}
      <div className="flex flex-wrap items-center gap-1.5 pt-2.5">
        <span className="flex items-center gap-1 text-[12px] font-medium text-[#1E9E4A]"><Icon name="check" size={13} stroke={2.6} />{L('Покупка подтверждена', 'Сатып алу расталды', 'Verified purchase')}</span>
        {x.tags.map(t => <span key={t} className="rounded-full bg-canvas px-2 py-0.5 text-[12px] text-ink/80">{t}</span>)}
      </div>
    </div>
  )
}

/** Product page block: summary, 2 latest reviews, «Все отзывы», «Написать отзыв». */
export function ReviewsSection({ p, onAll }: { p: any; onAll: () => void }) {
  useSM()
  const r = reviewsOf(p)
  return (
    <section id="reviews" className="mt-2 scroll-mt-[60px] rounded-[22px] bg-white px-4 pb-4 pt-4">
      <div className="flex items-baseline justify-between pb-3">
        <h3 className="text-[17px] font-semibold">{L('Отзывы', 'Пікірлер', 'Reviews')}</h3>
        <button type="button" onClick={onAll} className="text-[14px] font-medium text-brand">{L('Все', 'Барлығы', 'All')} {r.list.length}</button>
      </div>
      {r.count > 0 && <Summary r={r} />}
      <div className="pt-3 [&>*:last-child]:pb-0">{r.list.slice(0, 2).map(x => <Item key={x.id} x={x} />)}</div>
    </section>
  )
}

/** /shop/product/:id/reviews: full list with star filter. Writing a review happens from a delivered order (Заказы). */
export function ReviewsScreen({ p, onBack }: { p: any; onBack: () => void }) {
  const SM = useSM()
  const r = reviewsOf(p)
  const [only, setOnly] = useState(0)
  const list = only ? r.list.filter(x => x.rating === only) : r.list
  const chip = (on: boolean) => `flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] font-medium ${on ? 'bg-ink text-white' : 'bg-canvas text-ink'}`
  return (
    <div className="flex min-h-full flex-col bg-white">
      <ScreenHeader title={L('Отзывы', 'Пікірлер', 'Reviews')} onBack={onBack} />
      <div className="px-4 pb-2 pt-1">
        <span className="line-clamp-1 pb-3 text-[13px] text-muted">{SM.pname(p)}</span>
        {r.count > 0 && <Summary r={r} />}
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-1 pt-3 [scrollbar-width:none]">
        <button type="button" className={chip(!only)} onClick={() => setOnly(0)}>{L('Все', 'Барлығы', 'All')}</button>
        {[5, 4, 3, 2, 1].map(n => (
          <button key={n} type="button" className={chip(only === n)} onClick={() => setOnly(n)}>
            <svg width="12" height="12" viewBox="0 0 24 24"><path d={STAR} fill="#FFB800" /></svg>{n}
          </button>
        ))}
      </div>
      <div className="px-4 pb-4">
        {list.map(x => <Item key={x.id} x={x} />)}
        {!list.length && <p className="py-10 text-center text-sm text-muted">{L('Таких отзывов пока нет', 'Мұндай пікірлер әзірге жоқ', 'No such reviews yet')}</p>}
      </div>
    </div>
  )
}

const HINT = () => ['', L('Очень плохо', 'Өте нашар', 'Very bad'), L('Плохо', 'Нашар', 'Bad'), L('Нормально', 'Қалыпты', 'OK'), L('Хорошо', 'Жақсы', 'Good'), L('Отлично', 'Тамаша', 'Excellent')]

/** Bottom sheet: tap stars, pick quick tags, optional comment (real keyboard). Send pinned at the bottom. */
export function WriteReview({ p, order, onClose, initial = 0 }: { p: any; order: string; onClose: () => void; initial?: number }) {
  const SM = useSM()
  const [rating, setRating] = useState(initial)
  const [tags, setTags] = useState<string[]>([])
  const [text, setText] = useState('')
  const send = () => {
    addReview(p, order, rating, text.trim(), tags)
    toast(L('Спасибо! Отзыв появится после проверки', 'Рахмет! Пікір тексерілген соң шығады', 'Thanks! Your review appears after a check'))
    onClose()
  }
  return (
    <Sheet title={L('Ваш отзыв', 'Сіздің пікіріңіз', 'Your review')} onClose={onClose}
      footer={<Button onClick={send} disabled={!rating}>{L('Отправить', 'Жіберу', 'Send')}</Button>}>
      <p className="line-clamp-1 text-center text-[13px] text-muted">{SM.pname(p)}</p>
      <div className="flex justify-center gap-2 pt-4">
        {[1, 2, 3, 4, 5].map(i => (
          <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i}`} className="transition-transform active:scale-90">
            <svg width="40" height="40" viewBox="0 0 24 24"><path d={STAR} fill={i <= rating ? '#FFB800' : '#E2E4E8'} /></svg>
          </button>
        ))}
      </div>
      <p className="h-6 pt-1 text-center text-[14px] font-medium">{HINT()[rating]}</p>
      <h4 className="pb-2.5 pt-4 text-[15px] font-semibold">{L('Что понравилось?', 'Не ұнады?', 'What was good?')}</h4>
      <div className="flex flex-wrap gap-2">
        {reviewTags().map(([id, t]) => {
          const on = tags.includes(id)
          return <button key={id} type="button" onClick={() => setTags(on ? tags.filter(x => x !== id) : [...tags, id])}
            className={`h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors ${on ? 'bg-ink text-white' : 'bg-canvas text-ink hover:bg-line'}`}>{t}</button>
        })}
      </div>
      <h4 className="pb-2.5 pt-5 text-[15px] font-semibold">{L('Комментарий', 'Пікір', 'Comment')} <span className="font-normal text-muted">· {L('необязательно', 'міндетті емес', 'optional')}</span></h4>
      <textarea value={text} onChange={e => setText(e.target.value.slice(0, 500))} rows={4}
        placeholder={L('Как продаётся, свежесть, доставка…', 'Қалай сатылады, жаңалығы, жеткізу…', 'How it sells, freshness, delivery…')}
        className="w-full resize-none rounded-xl bg-canvas px-3.5 py-3 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-brand" />
      <span className="block text-right text-[12px] text-muted">{text.length}/500</span>
    </Sheet>
  )
}
