import type { ReactNode } from 'react'

/** iPhone-style device frame. `statusLight` = white status bar text (for screens with a dark hero). */
export function PhoneFrame({ children, statusLight }: { children: ReactNode; statusLight?: boolean }) {
  return (
    <div className="relative h-[844px] w-[390px] shrink-0 rounded-[54px] bg-[#111] p-[11px] shadow-[0_30px_80px_rgba(15,23,42,.25)]">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[44px] bg-white">
        <div className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[50px] items-center justify-between px-8 pt-1 text-[15px] font-semibold ${statusLight ? 'text-white' : 'bg-white text-ink'}`}>
          <span>9:41</span>
          <span className="absolute left-1/2 top-[11px] h-[30px] w-[112px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1.5">
            <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
            <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".5" y=".5" width="21" height="11" rx="3" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor"/><rect x="23" y="4" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".4"/></svg>
          </span>
        </div>
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden">{children}</div>
        {/* bottom sheets / dialogs are portalled here so they cover the whole screen, tab bar included */}
        <div id="phone-overlay" className="pointer-events-none absolute inset-0 z-40 [&>*]:pointer-events-auto" />
      </div>
    </div>
  )
}
