import { useRef, useState, type ReactNode } from 'react'
import { useSM, L } from '../../sm/useSM'
import { SM as S } from '../../sm'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { fmtPhone } from './login/PhoneNumber'
import { team } from './team'

/** The signed-in user's name and photo (SM.S.myName / SM.S.myPhoto override the demo data). */
export const myName = (): string => S.S.myName ?? S.nm(S.shop(S.D.me.shop).owner)
export const myPhoto = (): string | undefined => S.S.myPhoto

/** Round avatar: the user's photo, or initials on brand blue. */
export function Avatar({ size, text = 16 }: { size: number; text?: number }) {
  useSM()
  const ph = myPhoto()
  return ph
    ? <img src={ph} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
    : <span className="grid shrink-0 place-items-center rounded-full bg-brand-050 font-bold text-brand" style={{ width: size, height: size, fontSize: text }}>
        {myName().split(' ').map((x: string) => x[0]).join('').slice(0, 2)}
      </span>
}

/** Downscale a picked photo to 256 px (JPEG data URL) so it fits in localStorage. */
const shrink = (f: File) => new Promise<string>(res => {
  const img = new Image()
  img.onload = () => {
    const k = 256 / Math.min(img.width, img.height), c = document.createElement('canvas')
    c.width = c.height = 256
    const w = img.width * k, h = img.height * k
    c.getContext('2d')!.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h)
    res(c.toDataURL('image/jpeg', 0.85)); URL.revokeObjectURL(img.src)
  }
  img.src = URL.createObjectURL(f)
})

/** The signed-in user's phone: the shop's phone unless changed in Account (SM.S.myPhone). */
export const myPhone = (): string => S.S.myPhone ?? S.shop(S.D.me.shop).phone

export const setMyName = (n: string) => {
  S.S.myName = n
  const owner = team().find(m => m.role === 'owner'); if (owner) owner.name = n
  S.save()
}

/** Change the phone after the SMS code: also updates the owner's row in Staff. */
export const setMyPhone = (digits: string) => {
  const p = '+7 ' + fmtPhone(digits)
  S.S.myPhone = p
  const owner = team().find(m => m.role === 'owner'); if (owner) owner.phone = p
  S.save()
}

function Row({ k, v, onClick }: { k: string; v: ReactNode; onClick?: () => void }) {
  const inner = (
    <>
      <span className="w-[42%] shrink-0 text-[15px] text-muted">{k}</span>
      <span className="min-w-0 flex-1 text-right text-[15px] font-medium">{v}</span>
      {onClick && <Icon name="chev-r" size={18} className="shrink-0 text-muted" />}
    </>
  )
  const cls = 'flex w-full items-center gap-2 px-4 py-3.5 text-left'
  return onClick ? <button onClick={onClick} className={cls}>{inner}</button> : <div className={cls}>{inner}</div>
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3 className="mx-4 mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-muted">{title}</h3>
      <div className="mx-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">{children}</div>
    </>
  )
}

/** /shop/account: personal info (phone can be changed via SMS) and the company's details (read-only: set by the agent). */
export function Account({ onBack, onPhone }: { onBack: () => void; onPhone: () => void }) {
  const SM = useSM()
  const sh = SM.shop(SM.D.me.shop)
  const name = myName()
  const [photoSheet, setPhotoSheet] = useState(false)
  const [nameSheet, setNameSheet] = useState(false)
  const [draft, setDraft] = useState(name)
  const fileIn = useRef<HTMLInputElement>(null)

  const pick = async (f: File | undefined) => {
    if (!f) return
    SM.S.myPhoto = await shrink(f); SM.save()
    toast(L('Фото обновлено', 'Фото жаңартылды', 'Photo updated'))
  }
  const saveName = () => {
    const n = draft.trim(); if (n.length < 2) return
    setMyName(n); setNameSheet(false); toast(L('Сохранено', 'Сақталды', 'Saved'))
  }

  return (
    <div className="min-h-full bg-canvas pb-10">
      <ScreenHeader title={L('Мои данные', 'Менің деректерім', 'My details')} onBack={onBack} />

      <div className="flex flex-col items-center bg-white pb-6 pt-3">
        <button onClick={() => setPhotoSheet(true)} aria-label={L('Фото профиля', 'Профиль фотосы', 'Profile photo')} className="relative">
          <Avatar size={88} text={28} />
          <span className="absolute bottom-0 right-0 grid size-8 place-items-center rounded-full bg-brand text-white ring-[3px] ring-white"><Icon name="camera" size={16} /></span>
        </button>
        <input ref={fileIn} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }} />
        <b className="mt-3 text-[20px] font-semibold">{name}</b>
        <span className="text-[14px] text-muted">{SM.tx(SM.D.me.role)}</span>
      </div>

      <Card title={L('Личные данные', 'Жеке деректер', 'Personal')}>
        <Row k={L('Имя', 'Аты', 'Name')} v={name} onClick={() => { setDraft(name); setNameSheet(true) }} />
        <Row k={L('Телефон', 'Телефон', 'Phone')} v={myPhone()} onClick={onPhone} />
      </Card>

      <Card title={L('Компания', 'Компания', 'Company')}>
        <Row k={L('Магазин', 'Дүкен', 'Shop')} v={SM.nm(sh.name)} />
        <Row k={L('Юрлицо', 'Заңды тұлға', 'Legal entity')} v={SM.nm(sh.legal)} />
        <Row k={L('БИН / ИИН', 'БСН / ЖСН', 'BIN / IIN')} v={<span className="tabular-nums">{sh.bin}</span>} />
        <Row k={L('Адрес', 'Мекенжай', 'Address')} v={`${SM.nm(sh.district)}, ${SM.nm(sh.city)}`} />
        {sh.pos && <Row k={L('Касса', 'Касса', 'POS')} v={sh.pos} />}
        <Row k={L('С нами с', 'Бізбен', 'With us since')} v={SM.date(sh.since, true)} />
      </Card>

      <p className="mx-8 mt-3 text-center text-[13px] text-muted">
        {L('Чтобы изменить данные компании, напишите вашему агенту', 'Компания деректерін өзгерту үшін агентіңізге жазыңыз', 'To change company details, message your agent')}
      </p>

      {photoSheet && (
        <Sheet title={L('Фото профиля', 'Профиль фотосы', 'Profile photo')} onClose={() => setPhotoSheet(false)}>
          <div className="pb-6">
            <button onClick={() => { setPhotoSheet(false); fileIn.current?.click() }} className="flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left">
              <Icon name="img" size={20} /><span className="text-[15px]">{myPhoto() ? L('Изменить фото', 'Фотоны өзгерту', 'Change photo') : L('Загрузить фото', 'Фото жүктеу', 'Upload photo')}</span>
            </button>
            {myPhoto() && (
              <button onClick={() => { delete SM.S.myPhoto; SM.save(); setPhotoSheet(false); toast(L('Фото удалено', 'Фото жойылды', 'Photo removed')) }}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[#FF3B30]">
                <Icon name="trash" size={20} /><span className="text-[15px]">{L('Удалить фото', 'Фотоны жою', 'Remove photo')}</span>
              </button>
            )}
          </div>
        </Sheet>
      )}

      {nameSheet && (
        <Sheet title={L('Имя', 'Аты', 'Name')} onClose={() => setNameSheet(false)}
          footer={<Button onClick={saveName} disabled={draft.trim().length < 2}>{L('Сохранить', 'Сақтау', 'Save')}</Button>}>
          <form onSubmit={e => { e.preventDefault(); saveName() }} className="px-4 pb-2">
            <input autoFocus value={draft} onChange={e => setDraft(e.target.value)} maxLength={40}
              className="block w-full rounded-xl bg-canvas px-4 py-3.5 text-[16px] text-ink outline-none focus:ring-2 focus:ring-brand/30" />
          </form>
        </Sheet>
      )}
    </div>
  )
}
