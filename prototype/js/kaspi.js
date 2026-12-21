/* Sauda Market 6.0 — интерфейс в духе Kaspi.kz.
   Приёмы Kaspi: красный акцент на белом, светло-серый фон экрана, плоские белые карточки без теней,
   простые красные кнопки без градиентов, синие ссылки «Все», жёлтая плашка условий оплаты
   (у Kaspi — рассрочка, у нас — отсрочка), обычное нижнее меню на всю ширину с красной активной вкладкой,
   на главной сверху — компания, адрес и поиск, без лишних блоков.
   Подключается последним и перекрывает theme.js во всех трёх приложениях. */
SM.css('kaspi', `
:root{--brand:#1D5BE8;--brand-600:#174CCB;--brand-700:#123DA3;--brand-050:#EEF3FF;--brand-100:#D9E5FF;
  --k-red:#1D5BE8;--k-blue:#1D5BE8;--k-bg:#F2F3F5;--k-line:#E9EAEC;--k-txt:#1F1F1F;--k-mut:#8C8C8C;
  --vio-g:linear-gradient(180deg,#1D5BE8,#1D5BE8);--grad:linear-gradient(180deg,#1D5BE8,#1D5BE8);
  --bg:#F2F3F5;--line:#E9EAEC;--line-soft:#F0F1F3;--ink:#1F1F1F;--muted:#8C8C8C;--hl:#FFE14D;
  --soft:none;--sh-1:none;--sh-2:0 6px 18px rgba(0,0,0,.06)}
body{color:var(--k-txt)}

/* ---------- шапка прототипа и общие атомы ---------- */
.chrome{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border-bottom:1px solid var(--k-line)}
.logo .sm-logo{filter:none}
.wm{display:flex;align-items:center;gap:12px;font-family:Montserrat,Inter,sans-serif;text-transform:none;letter-spacing:0;color:#0A1C9E}
.wm-t{display:block;padding-left:10px;border-left:1.5px solid rgba(10,28,158,.28);font-family:Montserrat,Inter,sans-serif;font-weight:800;font-size:14.5px;line-height:.98;letter-spacing:-.2px;text-transform:none;color:#0A1C9E}
.wm small{margin:0;max-width:150px;white-space:normal;font-family:var(--sf,Inter),sans-serif;font-size:10.5px;line-height:1.25;font-weight:500;color:var(--muted);text-transform:none;letter-spacing:0}
.sm-lock{display:inline-flex;align-items:center;gap:calc(var(--lh) * .3);line-height:1}
.sm-lock .sm-mark{flex:none;display:block}
.sm-lock i{width:1.5px;align-self:stretch;margin:calc(var(--lh) * .08) 0;background:currentColor;opacity:.55}
.sm-lock .wm-t{padding:0;border:0;color:inherit;font-size:calc(var(--lh) * .42);line-height:.96;letter-spacing:-.3px;text-align:left;position:relative}
@media (max-width:1100px){.chrome .wm small{display:none}}
@media (max-width:560px){.chrome .wm{display:none}}
.sm-lock sup{position:absolute;right:calc(var(--lh) * -.3);top:0;font-size:calc(var(--lh) * .14);font-weight:700}
.seg,.lang,.tabs,.sh-seg2{background:var(--k-bg);border-radius:10px}
.seg button.on,.lang button.on,.tabs button.on,.sh-seg2 button.on{box-shadow:0 1px 3px rgba(0,0,0,.10)}
.card,.m-card,.sh-pr,.sh-strip,.sh-for,.q-run,.q-club,.mdl{box-shadow:none!important;border-radius:12px}
.card{border:1px solid var(--k-line)}
.btn,.m-btn{border-radius:10px;letter-spacing:0}
.btn-p,.m-btn.btn-p,.gd-go{background:var(--k-red)!important;color:#fff;box-shadow:none!important}
.btn-p:hover,.m-btn.btn-p:hover{background:#174CCB!important;filter:none}
.btn-s{background:var(--brand-050);color:var(--k-red)}
.btn-o{box-shadow:none;border:1px solid var(--k-line)}
.chip.on{box-shadow:none}
.pbar i{background:var(--k-red)}
.toast{border-radius:12px;background:#0B2257}
.inp:focus{box-shadow:0 0 0 3px rgba(29,91,232,.14)}
.gd-btn{background:var(--brand-050);color:var(--k-red)}

/* ---------- сцена телефона ---------- */
@media (min-width:561px){
.stage{background:#E9EAED}
.phone{box-shadow:0 30px 70px rgba(0,0,0,.20),inset 0 0 0 2px #3A3A42}
}
.m-scr{background:var(--k-bg)}
.m-index button.on i{background:var(--k-red)}

/* ---------- нижнее меню: обычное, на всю ширину, как в Kaspi ---------- */
.m-tab{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(5,1fr);gap:0;height:auto;padding:6px 4px 22px;background:#fff;border-top:1px solid var(--k-line);pointer-events:auto;z-index:30}
.m-tab::before{display:none}
.m-tab.hidden{display:none}
.m-tab button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:48px;font-size:10.5px;font-weight:500;color:#9A9A9A;background:none;border-radius:0;letter-spacing:0}
.m-tab button svg{stroke-width:1.9}
.m-tab button.on{color:var(--k-red);font-weight:600;background:none}
.m-tab .k-mid{color:#9A9A9A}
.m-tab .k-mid i{width:50px;height:50px;margin:-24px auto 2px;border-radius:50%;background:#1D5BE8;color:#fff;display:grid;place-items:center;font-style:normal;box-shadow:0 0 0 5px #fff}
.m-tab .k-mid.on{color:var(--k-red)}
.m-tab .k-mid.on i{background:#174CCB}
.m-tab .cnt{position:absolute;top:1px;left:calc(50% + 4px);right:auto;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--k-red);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;border:2px solid #fff}
.m-body{padding-bottom:84px}
@media (max-width:560px){.m-tab{padding:6px 4px calc(8px + env(safe-area-inset-bottom))}.m-body{padding-bottom:calc(72px + env(safe-area-inset-bottom))}}

/* ---------- заголовки экранов ---------- */
.m-hdr{background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;border-bottom:1px solid var(--k-line);padding:6px 12px 10px}
.m-hdr h2{font-size:18px;font-weight:700;letter-spacing:-.2px}
.m-back,.m-ibtn{background:transparent;box-shadow:none;color:var(--k-txt)}
.m-back:hover,.m-ibtn:hover{background:var(--k-bg)}
.m-ibtn .nb{background:var(--k-red)}
.m-sec{margin:22px 16px 10px}
.m-sec h3{font-size:18px;font-weight:700;letter-spacing:-.2px}
.m-sec a,.m-sec button{color:var(--k-blue);font-size:14px}
.m-card{background:#fff}
.m-btn{height:50px;font-size:16px}
.m-sheet{border-radius:16px 16px 0 0}
.qty{background:var(--k-red);border-radius:10px}
.qty.lt{background:var(--brand-050);color:var(--k-red)}
.sh-av{background:#E3E4E8;color:#5A5A5A}
.sh-ent.on{background:#FFF7F6}
.sh-ai{box-shadow:none}
.sh-login{background:#fff}

/* ---------- вход ---------- */
.fl-hero::before{background:linear-gradient(180deg,rgba(7,27,66,.55) 0%,rgba(12,44,104,.86) 55%,#1546C7 100%)}
.fl-hero .sm-lock{margin-bottom:4px;filter:drop-shadow(0 6px 18px rgba(0,0,0,.28))}
.fl-b{border-radius:16px 16px 0 0}
.fl-h{font-weight:700;letter-spacing:-.4px}
.fl-ft i{box-shadow:none}

/* ---------- главная: компания, адрес, поиск и ИИ-поиск ---------- */
.k-top{background:#fff;padding:6px 16px 14px;border-bottom:1px solid var(--k-line)}
.k-co{display:flex;align-items:center;gap:10px}
.k-ava{width:42px;height:42px;border-radius:50%;background:var(--k-red);color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700;flex:0 0 auto;border:0;cursor:pointer}
.k-cot{flex:1;min-width:0;text-align:left;background:none;border:0;padding:0;cursor:pointer}
.k-cot b{display:block;font-size:16px;font-weight:700;color:var(--k-txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k-cot small{display:flex;align-items:center;gap:3px;font-size:12.5px;color:var(--k-mut);margin-top:1px;white-space:nowrap;overflow:hidden}
.k-cot small span{overflow:hidden;text-overflow:ellipsis}
.k-cot small svg{flex:0 0 auto;color:var(--k-red)}
.k-srch{display:flex;gap:8px;margin-top:12px}
.k-q{flex:1;min-width:0;height:44px;border-radius:10px;background:var(--k-bg);display:flex;align-items:center;gap:7px;padding:0 11px;color:var(--k-mut);font-size:14px;cursor:pointer}
.k-q span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k-q i{font-style:normal;display:grid;place-items:center;color:var(--k-mut)}
.k-ai{flex:0 0 auto;height:44px;border-radius:10px;padding:0 13px;background:var(--brand-050);color:var(--k-red);display:flex;align-items:center;gap:6px;font-size:14px;font-weight:700;border:0;cursor:pointer}
.k-ai:hover{background:#FCDCD8}
.q-run{margin:12px 12px 0;border-radius:12px;padding:12px 14px 2px}
.q-run .h b{font-size:16px;font-weight:700;letter-spacing:-.2px}
.q-run .h button{color:var(--k-blue)}
.sh-heroc{margin-top:12px}
.sh-hhs{padding:0 12px;scroll-padding:0 12px;gap:8px}
.sh-bn{height:170px;border-radius:12px;padding:16px;box-shadow:none!important;background:#1D5BE8}
.sh-bn:nth-child(3n+2){background:#0B2257}
.sh-bn:nth-child(3n+3){background:#FF8A00}
.sh-bn::before{display:none}
.sh-bn b{font-size:20px;font-weight:700;letter-spacing:-.3px}
.sh-bn .cta{border-radius:8px;box-shadow:none}
.sh-bn .ad{border-radius:6px;background:rgba(0,0,0,.25)}
.sh-dots i.on{background:var(--k-red)}
.q-cats{display:grid;grid-auto-flow:row;grid-template-rows:none;grid-template-columns:repeat(4,1fr);grid-auto-columns:auto;gap:8px;padding:0 12px;overflow:visible}
.q-cats button{flex-direction:column;justify-content:flex-start;height:auto;padding:8px 4px 9px;gap:6px;border-radius:12px;font-size:11.5px;font-weight:500;text-align:center;line-height:1.2}
.q-cats .im{width:54px;height:54px;border-radius:12px;background:var(--k-bg)}
.q-deal{margin:14px 12px 0;width:calc(100% - 24px);border-radius:12px;background:#1D5BE8;box-shadow:none}
.q-deal::after{display:none}
.q-deal b{font-weight:700;letter-spacing:-.4px}
.q-deal em{border-radius:8px;color:var(--k-red)}
.sh-strip{margin:14px 12px 0;width:calc(100% - 24px)}

/* ---------- карточка товара ---------- */
.q-tile{border-radius:12px;box-shadow:none;padding:6px 6px 8px}
.q-tile:hover{box-shadow:0 4px 14px rgba(0,0,0,.06)}
.q-tile .ph{background:#fff;border-radius:8px}
.q-tile .pr b{font-weight:700;letter-spacing:-.2px}
.q-tile .pr em{color:var(--k-red)}
.q-tile .dfr{background:var(--hl);border-radius:4px}
.q-tile .dl{display:block;margin:3px 3px 0;font-size:11.5px;color:var(--k-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-tag{border-radius:4px}
.q-buy{background:var(--k-red);box-shadow:none;border-radius:8px;height:36px;font-weight:600}
.q-buy:hover{background:#174CCB;filter:none}
.q-tile .ad .qty{border-radius:8px}
.q-tile .fav.on,.q-cb.on{color:var(--k-red)}

/* ---------- профиль: строки как в «Мой банк» у Kaspi ---------- */
.q-prof .m-li{border-top:1px solid var(--k-line)}
.q-prof .m-li>svg:first-child{box-sizing:content-box;padding:8px;border-radius:50%;background:var(--brand-050);color:var(--k-red);flex:0 0 auto}
.q-prof .m-card>.m-li:first-child{border-top:0}

/* ---------- корзина и прочее ---------- */
.q-go{background:var(--k-red)!important;box-shadow:none!important;border-radius:10px}
.q-ok .c{background:#34C759}
.sh-pay button.on{border-color:var(--k-red);box-shadow:inset 0 0 0 1px var(--k-red)}
.q-ai{box-shadow:none;border-radius:12px}
.q-ai::before{display:none}
.q-ai .ai{background:var(--k-red);box-shadow:none}

/* ---------- факторинг ---------- */
.fk-hero{margin:12px;border-radius:12px;background:#fff;padding:18px 16px 16px;position:relative;overflow:hidden}
.fk-hero .tg{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:var(--k-red);background:var(--brand-050);padding:3px 8px;border-radius:6px}
.fk-hero h3{font-size:22px;font-weight:700;letter-spacing:-.4px;line-height:1.15;margin:10px 0 6px}
.fk-hero p{font-size:13.5px;color:#5A5A5A;line-height:1.45;margin:0}
.fk-how{display:flex;flex-direction:column;gap:12px;margin:16px 0 4px}
.fk-how div{display:flex;gap:12px;align-items:flex-start}
.fk-how i{width:32px;height:32px;border-radius:50%;background:var(--k-bg);color:var(--k-red);display:grid;place-items:center;flex:0 0 auto;font-style:normal;font-weight:700;font-size:13px}
.fk-how div>span{display:block;font-size:12.5px;color:var(--k-mut);line-height:1.35}
.fk-how b{display:block;font-size:14px;font-weight:600;color:var(--k-txt);margin-bottom:1px}
.fk-lim{margin:12px;border-radius:12px;background:#0B2257;color:#fff;padding:16px}
.fk-lim small{display:block;font-size:12px;color:rgba(255,255,255,.6)}
.fk-lim .v{font-size:28px;font-weight:700;letter-spacing:-.6px;margin:2px 0 10px}
.fk-lim .pb{height:6px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}
.fk-lim .pb i{display:block;height:100%;background:#1D5BE8;border-radius:3px}
.fk-lim .row2{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.7);margin-top:8px}
.fk-lim .bk{display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.12);font-size:12.5px;color:rgba(255,255,255,.8)}
.fk-tr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.fk-tr div{background:var(--k-bg);border-radius:10px;padding:10px 8px;text-align:center}
.fk-tr b{display:block;font-size:15px;font-weight:700}
.fk-tr span{display:block;font-size:11.5px;color:var(--k-mut);margin-top:2px}
.fk-deal{display:flex;gap:10px;align-items:center;padding:12px 0;border-top:1px solid var(--k-line)}
.fk-deal:first-of-type{border-top:0}
.fk-deal .t{flex:1;min-width:0}
.fk-deal .t b{display:block;font-size:14px;font-weight:600}
.fk-deal .t small{display:block;font-size:12px;color:var(--k-mut);margin-top:1px}
.fk-deal .s{text-align:right;flex:0 0 auto}
.fk-deal .s b{display:block;font-size:14px;font-weight:700}
.fk-deal .s small{display:block;font-size:11.5px;color:var(--k-mut)}
.fk-deal .s small.r{color:var(--k-red);font-weight:600}
.fk-terms{display:flex;gap:6px;margin-top:8px}
.fk-terms button{flex:1;height:34px;border-radius:8px;background:var(--k-bg);font-size:13px;font-weight:600;color:var(--k-txt);border:0}
.fk-terms button.on{background:#0B2257;color:#fff}
.fk-note{display:flex;gap:8px;align-items:flex-start;font-size:12px;color:#5A5A5A;background:#FFF8D6;border-radius:10px;padding:9px 10px;margin-top:8px;line-height:1.4}
.fk-note svg{flex:0 0 auto;color:#8A6500;margin-top:1px}
.fk-scan{display:flex;flex-direction:column;align-items:center;text-align:center;padding:30px 24px}
.fk-scan .sp{width:56px;height:56px;border-radius:50%;border:4px solid var(--k-bg);border-top-color:var(--k-red);animation:fkspin 1s linear infinite;margin-bottom:16px}
@keyframes fkspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.fk-scan .sp{animation:none}}
.fk-kv{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--k-line);font-size:13.5px}
.fk-kv:first-child{border-top:0}
.fk-kv span{color:var(--k-mut)}.fk-kv b{font-weight:600;text-align:right}
.sh-pay .kp.fk{background:#0B2257}

/* ---------- кабинеты дистрибьютора и админа ---------- */
:root{--grad-navy:linear-gradient(118deg,#071B42 0%,#0C2C68 60%,#1546C7 100%);box-shadow:none}
.ds-save{background:#0B2257!important;border-radius:12px}
.ds-save .big{color:#FFE14D}
.ds-save .cmp div{border-radius:10px}
.ds-save .btn,.ds-save .btn-p{background:#1D5BE8!important;color:#fff}
.cl-hero{box-shadow:none;border-radius:12px}
.kpi{border-radius:12px}
.card{border-radius:12px}
.side{background:#fff;border-right:1px solid var(--k-line)}
.side .who{background:var(--k-bg);border-radius:12px;box-shadow:none}
.side nav button svg{color:#8C8C8C}
.side nav button:hover{background:var(--k-bg)}
.side nav button.on{background:var(--brand-050);color:var(--k-red);box-shadow:inset 3px 0 0 var(--k-red);border-radius:8px}
.side nav button.on svg{color:var(--k-red)}
.side nav button.on .n{background:var(--k-red);color:#fff}
`);

/* 7.1 — карточка товара без поставщика и плитки категорий в духе Kaspi */
SM.css('kaspi7', `
.q-tile.k7{padding:0 0 10px;border-radius:14px;overflow:hidden}
.q-tile.k7 .ph{border-radius:0;background:#fff;aspect-ratio:1/1}
.q-tile.k7 .ph>.pimg img{padding:14px 16px 10px}
.q-tile.k7 .q-tag{top:8px;left:8px;bottom:auto;background:var(--brand-050);color:var(--brand-700);box-shadow:none;font-size:9.5px;padding:3px 6px}
.q-tile.k7 .q-tag.g{background:#FFF2CC;color:#7A5200}.q-tile.k7 .q-tag.g svg{color:#7A5200}
.q-off{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:6px;background:var(--brand);color:#fff;font-size:11px;font-weight:700;letter-spacing:-.1px}
.q-tile.k7 .ph .q-off{position:absolute;left:8px;bottom:8px;z-index:2}
.q-tile.k7 .fav{top:6px;right:6px;background:rgba(255,255,255,.9)}
.q-tile.k7 .fav.on{color:var(--brand)}
.q-tile.k7 .nm{margin:8px 10px 0;font-size:13px;font-weight:500;min-height:34px}
.q-tile.k7 .mt{display:flex;align-items:center;gap:3px;margin:4px 10px 0;font-size:11.5px;color:var(--k-mut)}
.q-tile.k7 .mt i{font-style:normal;color:#FFB800;font-size:12px}.q-tile.k7 .mt b{color:var(--ink);font-weight:600}
.q-tile.k7 .pr{margin:6px 10px 0;gap:6px}
.q-tile.k7 .pr b{font-size:17px;font-weight:800;letter-spacing:-.3px}
.q-tile.k7 .pr s{font-size:12px;color:var(--muted-2)}
.q-tile.k7 .pu{margin:1px 10px 0;font-size:11px;color:var(--k-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-tile.k7 .dfr{margin:7px 10px 0;max-width:calc(100% - 20px);font-size:11px;font-weight:600;padding:2px 6px;border-radius:5px;background:var(--hl);color:#1F1F1F}
.q-tile.k7 .ad{padding:10px 10px 0}
.q-tile.k7 .q-buy{height:38px;border-radius:10px;font-size:13px;gap:6px}

.q-pd.k7 .q-hero{height:320px;background:#fff}
.q-pd.k7 .q-hero .bd{left:16px;right:16px;justify-content:flex-start}
.q-pd.k7 .q-hero .q-tag{background:var(--brand-050);color:var(--brand-700);box-shadow:none}
.q-pd.k7 .q-hero .q-tag.c{background:#E3F3FC;color:#0A6FA8}
.pd-b{background:#fff;padding:14px 16px 18px;border-radius:0 0 20px 20px}
.pd-b h1{font-family:var(--sfd);font-size:22px;font-weight:700;letter-spacing:-.4px;line-height:1.2;margin:0}
.pd-rt{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;margin-top:8px;font-size:13px;color:var(--k-mut)}
.pd-rt b{color:var(--ink);font-weight:600}
.pd-rt em{flex-basis:100%;display:inline-flex;align-items:center;gap:5px;font-style:normal;font-size:12px;color:var(--brand-700);font-weight:600}
.pd-pr{display:flex;align-items:baseline;gap:6px;margin-top:14px;flex-wrap:wrap}
.pd-pr b{font-family:var(--sfd);font-size:28px;font-weight:800;letter-spacing:-.8px;line-height:1}
.pd-pr span{font-size:14px;color:var(--k-mut)}
.pd-pr s{font-size:14px;color:var(--muted-2)}
.pd-pu{margin-top:4px;font-size:12.5px;color:var(--k-mut)}
.pd-bon{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 12px;border-radius:12px;background:#FFF7D6;color:#1F1F1F;font-size:13px;font-weight:600}
.pd-bon svg{color:#B98600;flex:0 0 auto}.pd-bon span{flex:1;min-width:0}
.pd-bon small{font-size:11.5px;font-weight:600;color:#8A6400;white-space:nowrap}
.pd-card{margin:10px 12px 0;background:#fff;border-radius:16px;padding:4px 14px}
.pd-card h3{font-size:16px;font-weight:700;margin:12px 0 4px}
.pd-row{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--k-line)}
.pd-row:last-child{border-bottom:0}
.pd-row>svg{color:var(--brand);flex:0 0 auto;margin-top:1px}
.pd-row b{display:block;font-size:14px;font-weight:600;color:var(--ink)}
.pd-row span{display:block;font-size:12.5px;color:var(--k-mut);margin-top:2px;line-height:1.35}
.pd-row b span{display:inline;font-size:inherit;color:inherit;margin:0}
.pd-sp{display:flex;align-items:baseline;gap:6px;padding:9px 0;font-size:13.5px}
.pd-sp:last-child{padding-bottom:14px}
.pd-sp span{color:var(--k-mut);flex:0 0 auto}
.pd-sp i{flex:1;border-bottom:1px dotted #C9CBD0;transform:translateY(-3px)}
.pd-sp b{font-weight:500;color:var(--ink);text-align:right;max-width:55%}
.q-pd.k7 .q-promo{margin:10px 12px 0;border-radius:16px}
.q-pd.k7 .q-bar .p b{display:block;font-size:20px}
.q-pd.k7 .q-bar .p small{margin-top:1px}

.q-cats.k7{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:row;grid-template-rows:none;gap:14px 10px;padding:2px 16px 6px;overflow:visible}
.q-cats.k7 button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;height:auto;padding:0;background:none;border-radius:0;font-size:12px;font-weight:500;color:var(--ink);text-align:center;line-height:1.2;box-shadow:none;min-width:0}
.q-cats.k7 .im{width:100%;height:auto;aspect-ratio:1/1;border-radius:18px;background:var(--cb,#F2F3F5);position:relative;overflow:hidden;display:block;transition:transform .15s}
.q-cats.k7 button:active .im{transform:scale(.96)}
.q-cats.k7 .im img{position:absolute;inset:9%;width:82%;height:82%;object-fit:contain;mix-blend-mode:multiply}
.q-cats.k7 .im i{position:absolute;inset:0;display:grid;place-items:center;color:var(--brand)}
.q-cats.k7 .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:100%;min-height:29px}
.sh-chips .chip .ct{width:22px;height:22px;border-radius:6px;background:var(--cb,#F2F3F5);position:relative;overflow:hidden;flex:0 0 auto;margin-left:-4px}
.sh-chips .chip .ct img{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);object-fit:contain;mix-blend-mode:multiply}
.sh-chips .chip .ct i{display:none}
`);

/* Редизайн, шаги 2–3 (2026-12-21): минималистичный вход.
   Шаг 2: экран приветствия — фото сверху, заголовок и одна строка, кнопки прижаты к низу (как Glovo / Wolt).
   Шаг 3: экран «Номер телефона» — код страны + номер, «Продолжить», цифровая клавиатура iOS (как Lyft / Telegram). */
SM.css('login-v2', `
.sh-login0 .fl-hero{height:330px;justify-content:center;padding:0 24px 40px}
.sh-login0 .fl-b{padding:28px 24px 18px;text-align:center;background:#fff}
.sh-login0 .fl-h{font-size:26px;line-height:1.15;margin:0}
.fl-sub{margin:8px auto 0;max-width:280px;font-size:15px;line-height:1.4;color:var(--k-mut)}
.fl-act{margin-top:auto;padding-top:24px;display:flex;flex-direction:column;gap:10px}
.fl-act .sh-skip{margin:4px auto 0;font-size:14px}
.fl-legal{margin:8px 0 0;font-size:11.5px;line-height:1.45;color:var(--k-mut)}
.fl-legal a{color:var(--k-txt);text-decoration:underline;text-underline-offset:2px}

.ln{min-height:100%;display:flex;flex-direction:column;background:#fff;padding:8px 20px 0}
.ln .m-back{margin-left:-8px}
.ln-h{font-size:28px;font-weight:700;letter-spacing:-.5px;line-height:1.15;margin:14px 0 0}
.ln-sub{margin:8px 0 22px;font-size:15px;color:var(--k-mut)}
.ln-row{display:flex;gap:10px}
.ln-cc,.ln-num{height:58px;border-radius:12px;border:1px solid var(--k-line);padding:8px 14px;display:flex;flex-direction:column;justify-content:center;gap:2px;text-align:left}
.ln-cc{flex:0 0 auto}
.ln-num{flex:1;min-width:0;border:1.5px solid var(--brand);position:relative}
.ln-cc small,.ln-num small{font-size:12px;color:var(--k-mut);line-height:1}
.ln-cc b,.ln-num b{font-size:17px;font-weight:600;letter-spacing:.2px;line-height:1.2;white-space:nowrap}
.ln-num b span{color:#C4C6CC;font-weight:500}
.ln-num.has b::after{content:'';display:inline-block;width:1.5px;height:19px;background:var(--brand);margin-left:2px;vertical-align:-3px;animation:lnBlink 1s steps(1) infinite}
.ln-num:not(.has) b::before{content:'';display:inline-block;width:1.5px;height:19px;background:var(--brand);margin-right:2px;vertical-align:-3px;animation:lnBlink 1s steps(1) infinite}
@keyframes lnBlink{50%{opacity:0}}
.ln-go{margin-top:16px}
.ln .m-btn.btn-p.ln-go:disabled{background:#E9EAEC!important;color:#A5A7AD;opacity:1;cursor:default}
.ln-kb{margin:auto -20px 0;padding:8px 6px calc(24px + env(safe-area-inset-bottom));background:#D1D3D9;display:grid;grid-template-columns:repeat(3,1fr);gap:7px 6px}
.ln-kb button{height:48px;border-radius:7px;background:#fff;border:0;box-shadow:0 1px 0 rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#000;cursor:pointer}
.ln-kb button:active{background:#B7BAC2}
.ln-kb button b{font-size:24px;font-weight:400;line-height:1}
.ln-kb button small{font-size:9.5px;font-weight:600;letter-spacing:1.6px;line-height:1;margin-top:2px;min-height:10px}
.ln-kb button:last-child{background:transparent;box-shadow:none}
.ln-kb button:last-child:active{background:#B7BAC2}
`);
