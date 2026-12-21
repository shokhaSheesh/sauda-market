import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'

/** Favourites live in SM.S.fav ({ [productId]: true }), persisted with the demo state. */
export const isFav = (id: string): boolean => !!SM.S.fav?.[id]
export const favIds = (): string[] => Object.keys(SM.S.fav || {}).filter(id => SM.S.fav[id] && SM.prod(id))

export function toggleFav(id: string) {
  SM.S.fav ||= {}
  const on = !SM.S.fav[id]
  if (on) SM.S.fav[id] = true; else delete SM.S.fav[id]
  SM.save()
  toast(on ? L('Добавлено в избранное', 'Таңдаулыға қосылды', 'Added to favourites') : L('Убрано из избранного', 'Таңдаулыдан алынды', 'Removed from favourites'))
}
