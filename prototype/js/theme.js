/* Sauda Market 5.0 — «маркетплейс как Uzum, оболочка как iOS».
   Uzum Market (uzum.uz): фиолетовый акцент, карточка товара с кнопкой-днём доставки на всю ширину,
   жёлтая плашка (у Uzum — рассрочка, у нас — отсрочка оплаты), розовая скидка «↓8%», бейджи «ХИТ ПРОДАЖ»,
   яркие баннеры-карусели с точками, категории-пилюли.
   Apple iOS (Apple Store на Mobbin): системный шрифт SF Pro, крупные заголовки, серый фон групп #F2F2F7,
   плавающее «стеклянное» меню-капсула и отдельная круглая кнопка (у нас — ИИ), заголовки «Модель. Какая
   подходит?» → «Поставщики. Где выгоднее», сегментированные переключатели, иконки-«скруглённые квадраты».
   Подключается последним и перекрывает базовые стили всех трёх приложений. */
SM.css('theme', `
.scr,.sh-thx{display:none!important}
:root{--sf:-apple-system,'SF Pro Text',BlinkMacSystemFont,Inter,'Segoe UI',sans-serif;--sfd:-apple-system,'SF Pro Display',BlinkMacSystemFont,Inter,'Segoe UI',sans-serif;
  --fill:rgba(118,118,128,.12);--fill-2:rgba(118,118,128,.08);--sep:rgba(60,60,67,.14);--vio-g:linear-gradient(180deg,#1D5BE8 0%,#1D5BE8 100%);
  --glass:rgba(255,255,255,.74);--glass-bd:saturate(1.8) blur(22px);--soft:0 1px 2px rgba(0,0,0,.04),0 6px 20px rgba(0,0,0,.05)}
body{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}

/* ---------- шапка прототипа (стекло, сегменты iOS) ---------- */
.chrome{background:rgba(255,255,255,.76);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);border-bottom:.5px solid var(--sep);box-shadow:none}
.logo .sm-logo{filter:drop-shadow(0 4px 10px rgba(29,91,232,.30))}
.wm{font-family:var(--sfd);font-weight:800;font-size:19px;letter-spacing:-.6px;text-transform:lowercase;color:var(--ink);line-height:1}
.wm em{font-style:normal;font-weight:800;color:var(--brand);letter-spacing:-.6px}
.wm small{font-family:var(--sf);text-transform:none;letter-spacing:0;font-size:10.5px;font-weight:500;color:var(--muted);margin-top:4px}
.seg{background:var(--fill);border-radius:10px;padding:2px;gap:0}
.seg button{border-radius:8px;padding:7px 14px;font-weight:600;font-size:13px;color:var(--ink);transition:background .2s,box-shadow .2s}
.seg button:hover{color:var(--ink);background:rgba(255,255,255,.45)}
.seg button svg{color:var(--muted)}
.seg button.on{background:#fff;color:var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.12),0 3px 1px rgba(0,0,0,.04)}
.seg button.on svg{color:var(--brand)}
.lang{background:var(--fill);border-radius:9px;padding:2px;gap:0;border:0}
.lang button{border-radius:7px;padding:5px 9px;font-weight:600;color:var(--ink-2)}
.lang button.on{background:#fff;color:var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.12)}
.gd-btn{border-radius:999px!important;background:var(--brand-050);color:var(--brand)}
.gd-btn b{border-radius:999px}
.reset{border-radius:999px}
.proto-tag{border-radius:999px}

/* ---------- атомы ---------- */
.card{border-radius:18px;border:0;box-shadow:var(--soft)}
.card-h{border-bottom:.5px solid var(--sep)}
.card-h b,.card-h h3{font-family:var(--sfd);font-weight:700;font-size:16px;letter-spacing:-.3px}
.btn{border-radius:10px;font-weight:600;letter-spacing:-.1px}
.btn-p{background:var(--vio-g);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 4px 12px rgba(29,91,232,.26)}
.btn-p:hover{filter:brightness(1.06);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 6px 16px rgba(29,91,232,.32)}
.btn-s{background:var(--brand-050);color:var(--brand)}
.btn-s:hover{background:var(--brand-100)}
.btn-g{border:0;background:var(--fill);color:var(--ink)}
.btn-g:hover{background:rgba(118,118,128,.18)}
.btn-gold{background:var(--gold);color:#3A2A00}
.btn-sm,.btn-xs,.btn-lg{border-radius:10px}
.inp{border-radius:10px;border-color:var(--line);background:#fff}
.inp:focus{border-color:var(--brand);box-shadow:0 0 0 4px rgba(29,91,232,.14)}
.chip{border-radius:999px;border:0;background:var(--fill);color:var(--ink);font-weight:600}
.chip:hover{background:rgba(118,118,128,.18)}
.chip.on{background:var(--brand);color:#fff;box-shadow:0 4px 12px rgba(29,91,232,.25)}
.badge{border-radius:7px;padding:3px 8px;font-weight:600}
.tabs{display:flex;width:fit-content;max-width:100%;gap:0;background:var(--fill);border-radius:10px;padding:2px;border-bottom:0}
.tabs button{border:0;margin:0;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:600;color:var(--ink)}
.tabs button:hover{background:rgba(255,255,255,.45)}
.tabs button.on{background:#fff;color:var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.12),0 3px 1px rgba(0,0,0,.04)}
.stars svg.on{fill:#FFB800}.stars svg.half{fill:#FFD466}.stars svg{fill:#E5E5EA}
.pbar{background:var(--fill-2);border-radius:999px}.pbar i{background:var(--vio-g);border-radius:999px}
.ai-chip{background:var(--brand-050);color:var(--brand)}
.toast{border-radius:16px;background:rgba(28,28,30,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 20px 40px rgba(0,0,0,.25)}
.mdl{border-radius:22px}
.x-btn{border-radius:999px;background:var(--fill)}
.tgl.on{background:#34C759}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px}

/* ---------- сцена с телефоном ---------- */
@media (min-width:561px){
.stage{background:radial-gradient(900px 520px at 28% 0%,#F7F7F7 0%,rgba(247,247,247,0) 62%),#F2F2F7}
.phone{background:#0E0E12;box-shadow:0 50px 100px rgba(0,0,0,.22),0 18px 36px rgba(0,0,0,.14),inset 0 0 0 2px #3A3A42}
}
.m-scr{background:var(--bg)}
.m-index button{border-radius:10px}
.m-index button:hover{background:rgba(255,255,255,.7)}
.m-index button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08);outline:0}
.m-index button i{border-radius:999px;background:#E5E5EA;color:var(--ink-2)}
.m-index button.on i{background:var(--vio-g);color:#fff}
.m-note{border-radius:16px;box-shadow:var(--soft);border:0}

/* ---------- плавающее меню-капсула (iOS 26) + отдельная круглая кнопка ИИ ---------- */
.m-tab{position:absolute;left:0;right:0;bottom:0;height:auto;display:flex;align-items:center;gap:10px;padding:0 14px 24px;background:transparent;border:0;z-index:30;pointer-events:none}
.m-tab::before{content:'';position:absolute;left:0;right:0;bottom:0;height:118px;background:linear-gradient(180deg,rgba(242,242,247,0) 0%,rgba(242,242,247,.82) 55%,#F2F2F7 100%);pointer-events:none;z-index:-1}
.tb-pill{flex:1;min-width:0;display:grid;grid-template-columns:repeat(4,1fr);height:62px;padding:4px;border-radius:999px;background:var(--glass);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);box-shadow:0 0 0 .5px rgba(0,0,0,.07),0 10px 30px rgba(0,0,0,.12);pointer-events:auto}
.m-tab .tb-pill button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:999px;font-size:10px;font-weight:600;color:#3C3C43;letter-spacing:0;transition:background .2s,color .2s;min-width:0}
.m-tab .tb-pill button.on{background:rgba(29,91,232,.12);color:var(--brand)}
.m-tab .cnt{top:4px;right:calc(50% - 21px);background:var(--pink);border:2px solid #fff}
.m-tab .ai-b{pointer-events:auto;position:relative;flex:0 0 62px;width:62px;height:62px;margin:0;border-radius:50%;background:var(--vio-g);color:#fff;display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 24px rgba(29,91,232,.42);transition:transform .2s,box-shadow .2s}
.m-tab .ai-b:hover{transform:translateY(-1px)}
.m-tab .ai-b.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 0 4px rgba(29,91,232,.18),0 10px 24px rgba(29,91,232,.42)}
.m-tab .ai-b i{width:auto;height:auto;background:none;box-shadow:none;border-radius:0;color:#fff;display:grid;place-items:center}
.m-tab .ai-b i::after{display:none}
.m-tab .ai-b::after{content:'';position:absolute;top:9px;right:10px;width:10px;height:10px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 2px #1D5BE8}
.m-body{padding-bottom:98px}
.m-scr:has(.m-tab.hidden) .m-body{padding-bottom:0}
.q-bar,.m-fab,.sh-cin{bottom:0}
.m-scr:has(.m-tab.hidden) .m-fab,.m-scr:has(.m-tab.hidden) .sh-cin{bottom:0}
.m-scr:has(.m-tab.hidden) .q-bar{bottom:20px;margin-bottom:20px}

/* ---------- общие блоки мобилки ---------- */
.m-hdr{background:rgba(242,242,247,.82);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);padding:6px 16px 10px;border-bottom:0}
.m-hdr h2{font-family:var(--sfd);font-size:24px;font-weight:800;letter-spacing:-.6px}
.m-back,.m-ibtn{width:38px;height:38px;border-radius:50%;background:#fff;border:0;color:var(--ink);box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.06);display:grid;place-items:center;flex:0 0 auto;position:relative}
.m-ibtn .nb{background:var(--pink)}
.m-sec{margin:28px 16px 12px}
.m-sec h3{font-family:var(--sfd);font-size:22px;font-weight:800;letter-spacing:-.6px}
.m-sec h3 span{color:var(--muted)}
.m-sec a,.m-sec button{font-size:15px;font-weight:500;color:var(--brand);text-decoration:none}
.m-card{border-radius:20px;box-shadow:none;border:0;background:#fff}
.m-btn{border-radius:14px;font-weight:600;font-size:16px;letter-spacing:-.2px;height:52px}
.m-btn.btn-p{background:var(--vio-g);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 8px 20px rgba(29,91,232,.30)}
.m-btn.btn-p:hover{filter:brightness(1.06)}
.btn-o{background:#fff;border:0;color:var(--ink);box-shadow:0 0 0 .5px rgba(0,0,0,.1),0 1px 3px rgba(0,0,0,.06)}
.m-li{border-bottom:.5px solid var(--sep)}
.m-search{border-radius:12px;border:0;background:var(--fill)}
.m-sheet{border-radius:28px 28px 0 0}
.m-sheet-ov{background:rgba(0,0,0,.32)}
.qty{background:var(--vio-g);color:#fff;border-radius:11px;height:36px}
.qty.lt{background:var(--brand-050);color:var(--brand)}
.qty.w{display:flex;justify-content:space-between;height:52px;border-radius:14px;min-width:170px}
.qty.w button{width:52px;height:52px}.qty.w b{font-size:16px}
.q-empty{padding-top:90px;text-align:center}
.q-empty .ei{width:84px;height:84px;border-radius:26px;background:var(--brand-050);display:inline-grid;place-items:center;color:var(--brand)}
.sh-push{border-radius:22px;background:var(--glass);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 16px 40px rgba(0,0,0,.16)}
.sh-av{width:38px;height:38px;border-radius:50%;background:linear-gradient(180deg,#A8A8B3,#8A8A95);color:#fff;font-size:13px;font-weight:700;border:0}
.sh-chips{background:transparent;padding-bottom:12px}
.sh-seg2{border-radius:10px;box-shadow:none;border:0;background:var(--fill);padding:2px}
.sh-seg2 button{border-radius:8px;color:var(--ink)}
.sh-seg2 button.on{background:#fff;color:var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.12)}
.sh-strip{border-radius:16px;background:#fff;border:0}
.sh-kv{font-size:13px}
.sh-cc{background:var(--fill);color:var(--ink);border-radius:8px}
.sh-in{border-radius:14px;border:0;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.08);height:54px;font-weight:600;font-size:16px}
.sh-for{border-radius:16px;background:#fff}
.sh-big{font-family:var(--sfd);font-weight:800;font-size:30px;letter-spacing:-.8px}
.sh-otp span{border-radius:14px;border:0;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.08)}
.sh-otp span.f{box-shadow:0 0 0 2px var(--brand)}
.sh-ent{border-radius:18px;border:1.5px solid var(--line)}
.sh-ent.on{border-color:var(--brand);background:#FFF8F7}
.sh-ai{border-radius:22px;box-shadow:0 12px 30px rgba(29,91,232,.22)}
.sh-login{background:linear-gradient(180deg,#FFFFFF 0%,#F2F2F7 55%)}

/* ---------- вход: онбординг как в iOS («Добро пожаловать» + три возможности) ---------- */
.m-scr:has(.fl) .m-sbar{position:absolute;top:0;left:0;right:0;background:transparent;color:#fff;z-index:40}
.fl{background:var(--bg)}
.fl-hero{position:relative;height:292px;flex:0 0 auto;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;padding:0 24px 52px;color:#fff;text-align:center;background:#1546C7}
.fl-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fl-hero::before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(7,27,66,.55) 0%,rgba(12,44,104,.86) 55%,#1546C7 100%)}
.fl-hero>*:not(img){position:relative;z-index:2}
.fl-hero .sm-logo{border-radius:20px;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 16px 34px rgba(0,0,0,.45)}
.fl-hero .wm{color:#fff;font-size:24px;letter-spacing:-.8px;display:inline-block}
.fl-hero .wm em{color:#FFD24D}
.fl-hero p{font-size:13px;color:rgba(255,255,255,.82);margin:0;font-weight:500}
.fl-b{flex:1;display:flex;flex-direction:column;margin-top:-28px;position:relative;z-index:3;background:var(--bg);border-radius:28px 28px 0 0;padding:26px 22px 20px}
.fl-h{font-family:var(--sfd);font-size:28px;font-weight:800;letter-spacing:-.8px;line-height:1.1;text-align:center;margin:0 0 18px}
.fl-ft{display:flex;flex-direction:column;gap:14px;margin:0 4px 22px}
.fl-ft div{display:flex;gap:14px;align-items:flex-start;text-align:left}
.fl-ft i{width:40px;height:40px;border-radius:12px;flex:0 0 auto;display:grid;place-items:center;color:#fff;background:var(--c);font-style:normal;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.fl-ft b{display:block;font-size:15px;font-weight:700;letter-spacing:-.2px}
.fl-ft span{display:block;font-size:13px;color:var(--muted);line-height:1.35;margin-top:1px}
.fl .lbl{font-size:13px;color:var(--muted);font-weight:500;margin:0 0 6px 4px}
.fl-or{display:flex;align-items:center;gap:10px;margin:12px 0;font-size:12.5px;color:var(--muted-2)}
.fl-or::before,.fl-or::after{content:'';flex:1;height:.5px;background:var(--sep)}
.fl .sh-skip{margin-top:14px;color:var(--brand);font-weight:600;font-size:14px}

/* ---------- главная ---------- */
.q-home{background:transparent}
.q-top{background:linear-gradient(180deg,#FFFFFF 0%,#F2F2F7 100%);padding:4px 16px 16px;border-radius:0}
.q-addr{flex:1;min-width:0;display:flex;align-items:center;gap:9px;text-align:left}
.q-addr .ic{width:38px;height:38px;border-radius:50%;background:#fff;color:var(--brand);display:grid;place-items:center;flex:0 0 auto;box-shadow:0 0 0 .5px rgba(0,0,0,.05),0 2px 6px rgba(0,0,0,.05)}
.q-addr .tx{min-width:0}
.q-addr small{display:block;font-size:11.5px;color:var(--muted);font-weight:500}
.q-addr b{display:flex;align-items:center;gap:3px;font-size:15px;font-weight:700;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-hi{font-family:var(--sfd);font-size:32px;font-weight:800;letter-spacing:-.9px;margin:18px 0 14px;line-height:1.08}
.q-search{display:flex;align-items:center;gap:8px;height:48px;border-radius:14px;background:#fff;border:0;padding:0 5px 0 14px;color:var(--muted);cursor:pointer;box-shadow:0 0 0 .5px rgba(0,0,0,.04),0 6px 20px rgba(29,91,232,.10)}
.q-search span{flex:1;min-width:0;font-size:15px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-search i{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;color:var(--brand);font-style:normal;transition:background .15s}
.q-search i:hover{background:var(--brand-050)}
.q-svc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:6px 16px 0}
.q-svc button{background:transparent;border:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:11.5px;font-weight:600;color:var(--ink);line-height:1.2;text-align:center}
.q-svc i{width:60px;height:60px;border-radius:18px;display:grid;place-items:center;font-style:normal;color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 72%,#fff) 0%,var(--c) 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 14px color-mix(in srgb,var(--c) 32%,transparent);transition:transform .15s}
.q-svc button:hover i{transform:translateY(-2px)}
.q-ai{margin:22px 16px 0;border-radius:24px;padding:16px;border:0;background:#fff;position:relative;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.03),0 12px 32px rgba(29,91,232,.12)}
.q-ai::before{content:'';position:absolute;left:0;top:0;width:100%;height:110px;background:radial-gradient(360px 120px at 0% 0%,rgba(29,91,232,.16),rgba(29,91,232,0) 70%);pointer-events:none}
.q-ai>*{position:relative}
.q-ai .h{display:flex;gap:10px;align-items:center}
.q-ai .ai{width:36px;height:36px;border-radius:11px;background:var(--vio-g);color:#fff;display:grid;place-items:center;flex:0 0 auto;box-shadow:0 4px 10px rgba(29,91,232,.3)}
.q-ai .h b{font-family:var(--sfd);font-size:18px;font-weight:800;letter-spacing:-.4px;display:block}
.q-ai .h small{font-size:12px;color:var(--muted);display:block;margin-top:1px}
.q-ro{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
.q-ro button{background:#F5F5F8;border:0;border-radius:14px;padding:6px 6px 8px;position:relative;display:flex;flex-direction:column;text-align:left;min-width:0}
.q-ro .pimg{height:58px;background:transparent}.q-ro .pimg img{padding:2px}
.q-ro .d{position:absolute;top:5px;left:5px;z-index:2;font-size:9.5px;font-weight:800;background:#fff;color:var(--ink);border:0;padding:2px 5px;border-radius:6px}
.q-ro .d.r{background:var(--pink);color:#fff}
.q-ro b{font-size:10.5px;font-weight:600;line-height:1.25;margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:26px}
.q-ro small{font-size:11px;font-weight:800;color:var(--brand);margin-top:2px}
.q-ai .m-btn{height:48px;font-size:15px}
.q-run{margin:14px 16px 0;background:#fff;border:0;border-radius:22px;padding:14px 16px 4px}
.q-run .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}
.q-run .h b{font-family:var(--sfd);font-size:17px;font-weight:800;letter-spacing:-.3px}
.q-run .h button{font-size:14px;font-weight:500;color:var(--brand)}
.q-run .it{display:flex;gap:10px;align-items:center;width:100%;text-align:left;padding:11px 0;border-top:.5px solid var(--sep)}
.q-run .h+.it{border-top:0}
.sh-steps i{background:var(--fill)}.sh-steps i.on{background:var(--brand)}

/* баннеры — яркие карточки-карусель с точками, как у Uzum */
.sh-heroc{margin-top:22px}
.sh-hhs{padding:0 16px;scroll-padding:0 16px;gap:10px}
.m-hs{scroll-padding:0 16px}
.sh-bn{flex:0 0 100%;height:172px;border-radius:24px;padding:18px;justify-content:center;background:linear-gradient(135deg,#3B7BFF 0%,#1D5BE8 50%,#1546C7 100%);box-shadow:0 12px 28px rgba(29,91,232,.24)}
.sh-bn:nth-child(3n+2){background:linear-gradient(135deg,#FF6FA8 0%,#1D5BE8 52%,#B0145A 100%);box-shadow:0 12px 28px rgba(29,91,232,.22)}
.sh-bn:nth-child(3n+3){background:linear-gradient(135deg,#3D424B 0%,#2B2B2B 55%,#16181C 100%);box-shadow:0 12px 28px rgba(0,0,0,.26)}
.sh-bn::before{display:block;inset:auto;right:-50px;top:-70px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.28) 0%,rgba(255,255,255,0) 68%);z-index:1}
.sh-bn img{left:auto;right:0;width:48%;height:100%;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 38%);mask-image:linear-gradient(90deg,transparent 0%,#000 38%)}
.sh-bn>*:not(img){max-width:62%}
.sh-bn .ey{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.82}
.sh-bn b{font-family:var(--sfd);font-size:22px;font-weight:800;letter-spacing:-.6px;line-height:1.08;margin-top:5px}
.sh-bn .sub{font-size:12px;opacity:.82;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-bn .cta{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;margin-top:13px;background:#fff;color:var(--ink);font-size:13px;font-weight:700;padding:8px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.12)}
.sh-bn .ad{top:12px;right:12px;left:auto;border-radius:999px;background:rgba(255,255,255,.22);color:#fff;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:3px 8px}
.sh-dots{display:flex;justify-content:center;gap:6px;margin-top:12px}
.sh-dots i{width:7px;height:7px;border-radius:4px;background:rgba(60,60,67,.18);transition:width .25s,background .25s}
.sh-dots i.on{width:20px;background:var(--brand)}

/* Sauda Club */
.q-club{margin:18px 16px 0;width:calc(100% - 32px);background:#fff;border:0;border-radius:22px;padding:13px 14px;display:flex;gap:12px;align-items:center;text-align:left;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.q-club .lv{width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,var(--l1),var(--l2));color:#fff;display:grid;place-items:center;flex:0 0 auto;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.q-club .tx{flex:1;min-width:0}
.q-club .t{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}
.q-club .t b{font-size:15px;font-weight:700;letter-spacing:-.2px}
.q-club .t em{font-style:normal;font-size:11px;font-weight:800;color:#5A4200;background:var(--hl);padding:1px 7px;border-radius:6px}
.q-club .pb{height:5px;background:var(--fill-2);border-radius:999px;margin:8px 0 5px;overflow:hidden}
.q-club .pb i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#FFB800,#FF8A00)}
.q-club .s{font-size:11.5px;color:var(--muted)}
.q-club .bal{text-align:right;flex:0 0 auto}
.q-club .bal small{display:block;font-size:10.5px;color:var(--muted)}
.q-club .bal b{font-family:var(--sfd);font-size:18px;font-weight:800;letter-spacing:-.4px}

/* категории — пилюли с фото слева (как у Uzum), два ряда, листаются вбок */
.q-cats{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-auto-columns:152px;gap:8px;padding:0 16px 4px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 16px;scrollbar-width:none}
.q-cats::-webkit-scrollbar{display:none}
.q-cats button{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:9px;height:60px;padding:0 10px 0 6px;border-radius:16px;background:#fff;font-size:12.5px;font-weight:600;color:var(--ink);text-align:left;line-height:1.2;min-width:0;scroll-snap-align:start;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.q-cats .im{width:48px;height:48px;flex:0 0 auto;border-radius:12px;background:#F5F5F8;display:grid;place-items:center;overflow:hidden;position:relative;color:var(--brand)}
.q-cats .im .pimg{position:absolute;inset:0;background:transparent}.q-cats .im .pimg img{padding:4px;mix-blend-mode:multiply}
.q-cats .im i{font-style:normal}
.q-cats .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}

/* предложение недели — закатный градиент */
.q-deal{margin:22px 16px 0;width:calc(100% - 32px);border-radius:24px;background:linear-gradient(120deg,#FF8A3D 0%,#FF3D8B 52%,#1D5BE8 100%);color:#fff;padding:18px;display:flex;text-align:left;position:relative;overflow:hidden;min-height:140px;box-shadow:0 12px 28px rgba(255,61,139,.22)}
.q-deal::after{content:'';position:absolute;right:-50px;bottom:-70px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.30),rgba(255,255,255,0) 70%)}
.q-deal .tx{position:relative;z-index:2;max-width:60%}
.q-deal small{font-size:11px;font-weight:700;color:rgba(255,255,255,.88);text-transform:uppercase;letter-spacing:.06em}
.q-deal b{display:block;font-family:var(--sfd);font-size:26px;font-weight:800;letter-spacing:-.8px;margin:6px 0 4px;color:#fff;line-height:1.05}
.q-deal span{display:block;font-size:12px;color:rgba(255,255,255,.88);line-height:1.35}
.q-deal em{font-style:normal;display:inline-flex;align-items:center;gap:4px;margin-top:12px;background:#fff;color:var(--pink);font-size:13px;font-weight:700;padding:8px 14px;border-radius:999px}
.q-deal .im{position:absolute;right:6px;bottom:0;display:flex;align-items:flex-end;z-index:2}
.q-deal .im .pimg{width:66px;height:96px;background:transparent;margin-left:-20px}
.q-deal .im .pimg img{padding:0;filter:drop-shadow(0 10px 14px rgba(0,0,0,.28))}
.sh-pr{border-radius:20px;box-shadow:none;border:0;background:#fff}
.sh-brands button{width:76px;gap:6px;font-size:11.5px;font-weight:600}

/* ---------- карточка товара (как у Uzum) ---------- */
.sh-grid{gap:10px}
.q-tile{background:#fff;border-radius:18px;padding:6px 6px 8px;display:flex;flex-direction:column;position:relative;text-align:left;cursor:pointer;min-width:0;box-shadow:0 1px 2px rgba(0,0,0,.04);transition:box-shadow .2s}
.q-tile:hover{box-shadow:0 8px 24px rgba(0,0,0,.08)}
.q-tile .ph{position:relative;background:#F5F5F8;border-radius:13px;aspect-ratio:1/1;overflow:hidden}
.q-tile .ph>.pimg{position:absolute;inset:0;background:transparent;border-radius:13px}
.q-tile .ph>.pimg img{padding:12px}
.q-tile .ph img,.q-hero img,.q-li .im img,.q-ro img,.q-specs img{mix-blend-mode:multiply}
.q-tag{position:absolute;left:6px;bottom:6px;top:auto;z-index:2;display:inline-flex;align-items:center;gap:3px;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.02em;padding:3px 6px;border-radius:6px;background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.q-tag svg{color:#1F9D4C}
.q-tag.r,.q-tag.g{background:var(--pink);color:#fff}.q-tag.r svg,.q-tag.g svg{color:#fff}
.q-tag.c{background:#E3F3FC;color:#0A6FA8}.q-tag.c svg{color:#0A6FA8}.q-tag.v{background:var(--brand-050);color:var(--brand)}
.q-tile .fav{position:absolute;top:6px;right:6px;z-index:2;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:var(--ink);display:grid;place-items:center}
.q-tile .fav.on{color:var(--pink)}.q-tile .fav.on svg{fill:currentColor}
.q-tile .pr{margin:8px 3px 0;display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}
.q-tile .pr b{font-family:var(--sfd);font-size:16px;font-weight:800;letter-spacing:-.4px;white-space:nowrap}
.q-tile .pr em{font-style:normal;font-size:12px;font-weight:700;color:var(--pink);white-space:nowrap}
.q-tile .ol{display:block;margin:1px 3px 0;font-size:11.5px;color:var(--muted-2);text-decoration:line-through}
.q-tile .dfr{align-self:flex-start;margin:5px 3px 0;background:var(--hl);color:#1C1C1E;font-size:11px;font-weight:700;padding:2px 6px;border-radius:6px;white-space:nowrap;max-width:calc(100% - 6px);overflow:hidden;text-overflow:ellipsis}
.q-tile .nm{font-size:13px;font-weight:500;color:var(--ink);line-height:1.3;margin:6px 3px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:34px}
.q-tile .mt{font-size:11.5px;color:var(--muted);margin:4px 3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-tile .mt i{font-style:normal;color:#FFB800}
.q-tile .ad{position:static;margin-top:auto;padding-top:9px}
.q-buy{width:100%;height:36px;border-radius:11px;background:var(--vio-g);color:#fff;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.22);transition:filter .15s}
.q-buy:hover{filter:brightness(1.07)}
.q-tile .ad .qty{width:100%;height:36px;border-radius:11px;display:flex;justify-content:space-between;box-shadow:none}
.q-tile .ad .qty button{width:38px}.q-tile .ad .qty b{font-size:14px}
.q-hs{padding-bottom:4px}
.q-tile.sh-hs-t{flex:0 0 156px;scroll-snap-align:start}

/* ---------- товар (как Apple Store: по центру, заголовки «Поставщики. Где выгоднее») ---------- */
.q-hero{position:relative;background:#fff;height:330px}
.q-hero>.pimg{position:absolute;inset:0;background:transparent}
.q-hero>.pimg img{padding:30px 54px 24px}
.q-cb{position:absolute;top:8px;z-index:3;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.78);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 2px 8px rgba(0,0,0,.08);display:grid;place-items:center;color:var(--ink)}
.q-cb.l{left:14px}.q-cb.r{right:14px}.q-cb.on{color:var(--pink)}.q-cb.on svg{fill:currentColor}
.q-hero .bd{position:absolute;left:0;right:0;bottom:10px;z-index:3;display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.q-hero .bd .q-tag{position:static}
.q-pd-b{background:#fff;border-radius:0 0 28px 28px;margin-top:0;position:relative;z-index:4;padding:6px 20px 22px;text-align:center}
.q-brand{display:flex;gap:7px;align-items:center;justify-content:center;font-size:13.5px;font-weight:600;flex-wrap:wrap;text-align:center;width:100%;color:var(--ink)}
.q-brand .u{color:var(--brand)}
.q-brand small{flex-basis:100%;font-size:12px;color:var(--muted);font-weight:500}
.q-best{display:inline-block;margin-top:12px;font-size:12px;font-weight:700;color:var(--orange)}
.q-pd-b h1{font-family:var(--sfd);font-size:27px;font-weight:800;letter-spacing:-.8px;line-height:1.1;margin:4px 0 6px}
.q-pd-b .sub{font-size:13px;color:var(--muted)}
.q-price{display:flex;align-items:baseline;justify-content:center;gap:6px;margin-top:12px;flex-wrap:wrap}
.q-price b{font-family:var(--sfd);font-size:23px;font-weight:700;letter-spacing:-.5px}
.q-price span{font-size:14px;color:var(--muted);font-weight:500}
.q-price s{font-size:13px;color:var(--muted-2)}
.q-rchip{display:inline-flex;align-items:center;gap:5px;margin-top:10px;border:0;background:var(--fill);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;color:var(--ink-2)}
.q-specs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:18px;border:0}
.q-specs div{background:#F5F5F8;border-radius:14px;padding:10px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;min-width:0;border:0}
.q-specs svg{color:var(--brand)}
.q-specs b{font-size:12px;font-weight:700;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.q-specs span{font-size:10.5px;color:var(--muted);line-height:1.15}
.q-promo{margin:14px 16px 0;background:var(--gold-bg);border-radius:18px;padding:13px 14px;display:flex;gap:10px;align-items:center;color:#8A5A00}
.q-promo b{display:block;font-size:14px;color:var(--ink)}
.q-promo span{font-size:12px}
.sh-off{border-radius:20px;box-shadow:none;border:1.5px solid var(--line);background:#fff}
.sh-off.best{border:2px solid var(--brand);box-shadow:0 10px 26px rgba(29,91,232,.12)}
.sh-off .pr{font-family:var(--sfd);letter-spacing:-.5px}
.q-bar{position:sticky;z-index:15;margin:12px 12px 0;padding:10px 10px 10px 16px;border-radius:22px;background:var(--glass);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);border:0;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 10px 30px rgba(0,0,0,.10);display:flex;gap:12px;align-items:center}
.q-bar .p{flex:1;min-width:0}
.q-bar .p small{display:block;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-bar .p b{font-family:var(--sfd);font-size:19px;font-weight:800;letter-spacing:-.5px}
.q-bar .p b span{font-size:12px;color:var(--muted);font-weight:500}
.q-bar .m-btn{width:auto;flex:0 0 auto;padding:0 22px;height:48px}
.q-go{display:flex;align-items:center;gap:10px;width:100%;height:56px;border-radius:18px;background:var(--vio-g);color:#fff;padding:0 16px 0 10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 10px 24px rgba(29,91,232,.32)}
.q-go:hover{filter:brightness(1.06)}
.q-go .n{width:36px;height:36px;border-radius:12px;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:14px;font-weight:800}
.q-go .t{flex:1;text-align:left;font-size:16px;font-weight:700;letter-spacing:-.2px}
.q-go b{font-size:16px;font-weight:800;white-space:nowrap}
.m-fab{background:transparent;padding:10px 16px}

/* ---------- корзина ---------- */
.sh-stp{display:flex;align-items:center;margin:4px 16px 14px}
.sh-stp span{display:flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600;color:var(--muted)}
.sh-stp span i{width:24px;height:24px;border-radius:50%;background:var(--fill);border:0;display:grid;place-items:center;font-size:11.5px;font-weight:800;font-style:normal;color:var(--muted)}
.sh-stp span.on{color:var(--ink)}.sh-stp span.on i{background:var(--vio-g);color:#fff}
.sh-stp span.dn i{background:#34C759;color:#fff}
.sh-stp em{flex:1;height:2px;border-radius:1px;background:var(--fill);margin:0 8px}.sh-stp em.on{background:var(--brand)}
.q-split{margin:0 16px 12px;background:#fff;border-radius:16px;padding:11px 13px;display:flex;gap:9px;color:var(--ink-2);font-size:12.5px;line-height:1.4}
.q-split svg{flex:0 0 auto;margin-top:1px;color:var(--brand)}
.q-grp{margin:0 16px 12px;background:#fff;border:0;border-radius:22px;padding:16px}
.q-grp .gh{display:flex;gap:10px;align-items:center}
.q-grp .gh .t{flex:1;min-width:0}
.q-grp .gh .t b{display:block;font-family:var(--sfd);font-size:17px;font-weight:700;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-grp .gh .t small{font-size:12px;color:var(--muted)}
.q-grp .gh .sum{font-family:var(--sfd);font-size:16px;font-weight:800;white-space:nowrap}
.q-min{margin:12px 0 2px;background:#FFF4E0;border-radius:12px;padding:9px 11px;font-size:12px;color:#8A5300}
.q-min b{color:#6B3F00}
.q-min .pbar{margin-top:7px;height:5px;background:#FFE2B3}.q-min .pbar i{background:#FF9F0A}
.q-min.ok{background:#E6F7EB;color:#1F9D4C;display:flex;gap:7px;align-items:center;font-weight:600}
.q-li{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:.5px solid var(--sep)}
.q-li .im{width:58px;height:58px;border-radius:14px;background:#F5F5F8;flex:0 0 auto;position:relative;overflow:hidden}
.q-li .im .pimg{position:absolute;inset:0;background:transparent}.q-li .im .pimg img{padding:5px}
.q-li .t{flex:1;min-width:0}
.q-li .t b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;font-weight:500;line-height:1.3}
.q-li .t small{display:block;font-size:12px;color:var(--muted);margin-top:1px}
.q-li .t em{display:block;font-style:normal;font-family:var(--sfd);font-size:14px;font-weight:800;margin-top:2px}
.q-hint{margin-top:10px;background:var(--gold-bg);color:#8A5A00;border-radius:12px;padding:9px 11px;font-size:12px;font-weight:600;display:flex;gap:7px;align-items:center}
.q-lbl{font-size:12.5px;font-weight:500;color:var(--muted);margin-top:16px;text-transform:uppercase;letter-spacing:.02em}
.sh-pay button{border-radius:12px;border:0;background:var(--fill);padding:9px 12px;font-size:12.5px;font-weight:600;display:inline-flex;gap:6px;align-items:center;color:var(--ink)}
.sh-pay button.on{background:#fff;color:var(--ink);box-shadow:0 0 0 2px var(--brand),0 4px 12px rgba(29,91,232,.14)}
.sh-pay .kp{background:#1D5BE8;color:#fff;border-radius:5px;padding:1px 5px;font-size:10px;font-weight:800}
.sh-cb{margin-top:10px;background:var(--gold-bg);color:#8A5A00;border-radius:12px;padding:9px 11px;font-size:12px;font-weight:600;display:flex;gap:7px;align-items:center}

/* ---------- заказ оформлен ---------- */
.q-ok{text-align:center;padding:34px 24px 18px}
.q-ok .c{width:84px;height:84px;border-radius:50%;background:var(--vio-g);color:#fff;display:grid;place-items:center;margin:0 auto 22px;box-shadow:0 0 0 12px rgba(29,91,232,.10),0 0 0 26px rgba(29,91,232,.05),0 16px 36px rgba(29,91,232,.38);animation:qPop .5s cubic-bezier(.2,1.4,.4,1) both}
.q-ok h2{font-family:var(--sfd);font-size:30px;font-weight:800;letter-spacing:-.9px}
.q-ok p{font-size:14px;color:var(--muted);margin-top:6px;line-height:1.45}
@keyframes qPop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}

/* ---------- отслеживание ---------- */
.q-trk{margin:0 16px 12px;background:#fff;border:0;border-radius:22px;padding:16px 16px 18px}
.q-trk .eta{margin:16px 0 14px}
.q-trk .eta small{display:block;font-size:12.5px;color:var(--muted)}
.q-trk .eta b{display:block;font-family:var(--sfd);font-size:26px;font-weight:800;letter-spacing:-.7px;margin-top:2px}
.q-steps{display:flex;align-items:center}
.q-steps i{width:36px;height:36px;border-radius:50%;background:var(--fill-2);border:0;color:var(--muted-2);display:grid;place-items:center;flex:0 0 auto;font-style:normal}
.q-steps i.on{background:var(--brand-050);color:var(--brand)}
.q-steps i.cur{background:var(--vio-g);color:#fff;box-shadow:0 0 0 5px rgba(29,91,232,.14)}
.q-steps em{flex:1;height:3px;border-radius:2px;background:var(--fill);margin:0 4px}
.q-steps em.on{background:var(--brand)}
.q-trk .now{margin-top:14px;font-size:13px;color:var(--muted)}
.q-trk .now b{color:var(--ink)}
.q-mapc .sh-map{display:block;width:100%;height:auto;border-radius:16px}
.q-mapc .ib,.sh-eta .ib{width:36px;height:36px;border-radius:11px;background:var(--brand-050);color:var(--brand);display:grid;place-items:center;flex:0 0 auto;font-style:normal}

/* ---------- чат (как iMessage) ---------- */
.sh-chat{background:#fff}
.sh-chat .m-hdr{background:rgba(255,255,255,.82);border-bottom:.5px solid var(--sep)}
.sh-b{border-radius:20px;font-size:14px;box-shadow:none;padding:9px 13px 7px}
.sh-b.ai{background:#E9E9EB;color:var(--ink);border-top-left-radius:20px;border-bottom-left-radius:6px}
.sh-b.me{background:var(--vio-g);color:#fff;border-top-right-radius:20px;border-bottom-right-radius:6px}
.sh-b.me .tm{color:rgba(255,255,255,.72)}
.sh-cin{background:rgba(255,255,255,.86);backdrop-filter:var(--glass-bd);-webkit-backdrop-filter:var(--glass-bd);border-top:0;margin:0 10px;border-radius:24px;box-shadow:0 0 0 .5px rgba(0,0,0,.07),0 8px 24px rgba(0,0,0,.10);padding:6px}
.sh-cin input{background:transparent;border:0;border-radius:999px;height:40px}
.sh-cin .r{width:40px;height:40px}
.sh-cin .snd{background:var(--vio-g)}
.sh-qr{padding:4px 12px 10px}
.sh-qr button{border:0;color:var(--brand);background:var(--brand-050);border-radius:999px;font-weight:600}

/* ---------- Sauda Club ---------- */
.cl-hero{border-radius:26px;background:linear-gradient(135deg,var(--l1),var(--l2));box-shadow:0 14px 34px rgba(0,0,0,.14)}
.cl-hero .big{font-family:var(--sfd);font-weight:800;letter-spacing:-1px}
.cl-lv>div{border-radius:16px}

/* ---------- кабинет клиента — списки как в «Настройках» iOS ---------- */
.q-prof .m-li>svg:first-child{box-sizing:content-box;width:18px;height:18px;padding:6px;border-radius:9px;background:var(--brand);color:#fff;flex:0 0 auto}
.q-prof button.m-li:nth-of-type(1)>svg:first-child{background:#0A84FF}
.q-prof button.m-li:nth-of-type(2)>svg:first-child{background:#34C759}
.q-prof button.m-li:nth-of-type(3)>svg:first-child{background:var(--brand)}
.q-prof button.m-li:nth-of-type(4)>svg:first-child{background:#0A1C9E}
.q-prof .m-li:last-child{border-bottom:0}
.q-prof .m-li>svg:last-child:not(:first-child){color:#C7C7CC}

/* ---------- кабинеты (как macOS: светлое боковое меню, заливка выбранного пункта) ---------- */
.panel{background:#F5F5F7}
.side{background:#F7F7FA;color:var(--ink);border-right:.5px solid var(--sep)}
.side .who{background:#fff;border:0;border-radius:14px;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.side .who span{color:var(--muted)}
.side .grp{font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--muted-2)}
.side nav button{border-radius:9px;padding:7px 10px;color:var(--ink);font-weight:500;font-size:13.5px}
.side nav button svg{opacity:1;color:var(--brand)}
.side nav button:hover{background:rgba(118,118,128,.10);color:var(--ink)}
.side nav button.on{background:var(--vio-g);color:#fff;font-weight:600;box-shadow:0 3px 10px rgba(29,91,232,.26)}
.side nav button.on svg{color:#fff}
.side nav button .n{background:rgba(118,118,128,.14);color:var(--ink-2);border-radius:999px;font-weight:600}
.side nav button.on .n{background:rgba(255,255,255,.24);color:#fff}
.side .foot{border-top:.5px solid var(--sep);color:var(--muted)}
.h1{font-family:var(--sfd);font-size:32px;font-weight:800;letter-spacing:-1px}
.kpi{border-radius:20px;border:0;box-shadow:var(--soft)}
.kpi:hover{transform:translateY(-1px);box-shadow:0 1px 2px rgba(0,0,0,.04),0 12px 28px rgba(0,0,0,.07)}
.kpi .k{font-size:12.5px;font-weight:500;color:var(--muted)}
.kpi .v{font-family:var(--sfd);font-size:28px;font-weight:700;letter-spacing:-.9px}
.kpi.hl{background:linear-gradient(135deg,#3B7BFF 0%,#1D5BE8 50%,#1546C7 100%);border:0;color:#fff;box-shadow:0 14px 32px rgba(29,91,232,.28)}
.kpi.hl .k{color:rgba(255,255,255,.82)}
.kpi.gold{background:var(--gold-bg)}
thead th{background:transparent;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--muted);border-bottom:.5px solid var(--sep)}
thead th,tbody td{padding-left:12px;padding-right:12px}
.main .card:has(> table){overflow-x:auto}
tbody td{border-bottom:.5px solid var(--sep)}
tbody tr:hover{background:#FFF8F7}
.filters{background:#fff;border-radius:16px}
.hb-t{background:var(--fill-2)}
.ds-save{border-radius:22px}

/* ---------- адаптив ---------- */
@media (max-width:900px){
  .kpi .v{font-size:21px}
  .h1{font-size:25px}
  .main .grid2>*,.main .grid3>*,.main [style*="grid-template-columns"]>*{min-width:0}
  .ds-aging{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:560px){
  .lang button{padding:5px 7px}
  .seg button{padding:7px 10px}
  .m-tab{padding:0 12px calc(12px + env(safe-area-inset-bottom));min-height:0}
  .m-body{padding-bottom:calc(90px + env(safe-area-inset-bottom))}
  .fl-hero{height:262px;padding-bottom:50px}
  .fl-hero .wm{display:inline-block}
}
@media (max-width:380px){
  .q-hi{font-size:28px}
  .q-specs b{font-size:11px}
  .q-deal .im{opacity:.9}
  .sh-stp span{font-size:11px}
  .fl-h{font-size:25px}
  .q-svc i{width:54px;height:54px;border-radius:16px}
}
`);
