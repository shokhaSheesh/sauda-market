/* Sauda Market — мобильное приложение клиента (магазин / HoReCa) */
(function () {
const SM = window.SM, L = SM.L, ic = SM.ic, esc = SM.esc;

SM.css('shop', `
.sh-hello{padding:4px 16px 14px;background:#fff}
.sh-hello .t{display:flex;align-items:center;gap:10px}
.sh-pt{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;color:var(--muted);font-weight:600}
.sh-av{width:40px;height:40px;border-radius:14px;background:var(--gold-bg);color:#8A6500;display:grid;place-items:center;font-weight:800}
.sh-ai{margin:14px 16px 4px;border-radius:22px;padding:16px;color:#fff;background:var(--horn-w) right -18px top -6px/150px auto no-repeat,var(--grad);position:relative;overflow:hidden;box-shadow:0 12px 26px rgba(31,28,25,.28)}
.sh-ai .rw .dot{width:9px;height:9px;border-radius:50%;flex:0 0 auto;background:#FFC94D;box-shadow:0 0 0 3px rgba(255,201,77,.25)}
.sh-ai .rw .dot.r{background:#FF6B6B;box-shadow:0 0 0 3px rgba(255,107,107,.28);animation:pulse 1.6s infinite}
.sh-ai::after{content:'';position:absolute;right:-40px;top:-40px;width:150px;height:150px;border-radius:50%;background:rgba(242,183,5,.22)}
.sh-ai .ttl{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15.5px;position:relative;z-index:1}
.sh-ai .rw{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.12);border-radius:12px;padding:8px 10px;margin-top:8px;font-size:12.5px;position:relative;z-index:1}
.sh-ai .rw b{flex:1;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sh-ai .rw span{font-weight:700;color:#FFE38A;white-space:nowrap}
.sh-ai .go{margin-top:12px;background:var(--gold);color:#3A2B00;position:relative;z-index:1}
.sh-bn{flex:0 0 300px;height:150px;border-radius:18px;overflow:hidden;position:relative;scroll-snap-align:start;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:14px;text-align:left}
.sh-bn img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sh-bn::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.65));z-index:1}
.sh-bn>*{position:relative;z-index:2}
.sh-bn b{font-size:16px;font-weight:800;line-height:1.2}
.sh-bn small{font-size:11.5px;opacity:.85}
.sh-bn .ad{position:absolute;top:10px;right:10px;font-size:9.5px;font-weight:700;background:rgba(0,0,0,.35);padding:2px 6px;border-radius:5px;z-index:2}
.sh-bn .ph-ic{position:absolute;right:16px;top:22px;opacity:.35;z-index:1}
.sh-qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px 16px 0}
.sh-qa button{background:#fff;border-radius:16px;padding:12px 4px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;font-weight:600;box-shadow:var(--sh-1);line-height:1.2;text-align:center}
.sh-qa i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-style:normal}
.sh-cats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 16px}
.sh-cats button{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;font-weight:600;text-align:center;line-height:1.2}
.sh-cats i{width:62px;height:62px;border-radius:18px;background:#fff;display:grid;place-items:center;color:var(--brand);box-shadow:var(--sh-1);font-style:normal}
.sh-pr{flex:0 0 250px;background:#fff;border-radius:18px;padding:14px;box-shadow:var(--sh-1);scroll-snap-align:start;text-align:left}
.sh-pr .h{display:flex;gap:10px;align-items:center;margin-bottom:10px}
.sh-pr b{font-size:13.5px;line-height:1.3;display:block}
.sh-strip{margin:16px 16px 0;background:var(--amber-bg);border-radius:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;color:#7A4A00;font-size:12.5px;text-align:left;width:calc(100% - 32px)}
.sh-strip b{color:#5C3800}
.sh-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 16px 16px}
.sh-hs-t{flex:0 0 150px;scroll-snap-align:start}
.sh-chips{display:flex;gap:6px;overflow-x:auto;padding:0 16px 12px;background:#fff}
.sh-chips::-webkit-scrollbar{height:0}
.sh-off{background:#fff;border-radius:16px;padding:12px;margin:0 16px 10px;box-shadow:var(--sh-1);border:2px solid transparent}
.sh-off.best{border-color:var(--brand)}
.sh-off .top{display:flex;gap:10px;align-items:center}
.sh-off .pr{font-size:18px;font-weight:800;letter-spacing:-.4px}
.sh-meta{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11.5px;color:var(--muted);margin-top:8px}
.sh-meta span{display:inline-flex;align-items:center;gap:4px}
.sh-dhero{padding:18px 16px 16px;color:#fff;background:var(--c)}
.sh-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.sh-stats div{background:rgba(255,255,255,.16);border-radius:12px;padding:8px 10px}
.sh-stats b{display:block;font-size:15px}.sh-stats span{font-size:10.5px;opacity:.85}
.sh-ro{background:#fff;border-radius:16px;padding:12px;margin:0 16px 10px;box-shadow:var(--sh-1)}
.sh-ro.off{opacity:.5}
.sh-ro .pimg{width:52px;height:52px;border-radius:12px;flex:0 0 auto}
.sh-days{height:6px;border-radius:6px;background:var(--line-soft);position:relative;margin:8px 0 4px}
.sh-days i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}
.sh-days u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink);border-radius:2px}
.sh-chat{display:flex;flex-direction:column;min-height:100%;background:#ECE5DB url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='4' cy='4' r='1.2' fill='%23d9cfc1'/%3E%3C/svg%3E")}
.sh-msgs{flex:1;padding:12px 12px 6px;display:flex;flex-direction:column;gap:8px}
.sh-b{max-width:84%;padding:9px 12px 7px;border-radius:16px;font-size:13.5px;line-height:1.4;box-shadow:0 1px 1px rgba(0,0,0,.06);animation:fadeUp .2s both}
.sh-b.ai{background:#fff;align-self:flex-start;border-top-left-radius:5px}
.sh-b.me{background:#D9FDD3;align-self:flex-end;border-top-right-radius:5px}
.sh-b .tm{display:block;text-align:right;font-size:10px;color:var(--muted-2);margin-top:2px}
.sh-b.wide{max-width:94%;width:94%}
.sh-typing{display:inline-flex;gap:4px;padding:4px 2px}
.sh-typing i{width:7px;height:7px;border-radius:50%;background:var(--muted-2);animation:pulse 1s infinite}
.sh-typing i:nth-child(2){animation-delay:.15s}.sh-typing i:nth-child(3){animation-delay:.3s}
.sh-qr{display:flex;gap:6px;overflow-x:auto;padding:4px 12px 8px}
.sh-qr::-webkit-scrollbar{height:0}
.sh-qr button{background:#fff;border:1px solid #D9E3F5;color:var(--brand-700);font-size:12px;font-weight:600;padding:7px 11px;border-radius:999px;white-space:nowrap}
.sh-cin{position:sticky;bottom:0;display:flex;gap:8px;align-items:center;padding:8px 10px 10px;background:#F4F1EC}
.sh-cin input{flex:1;height:42px;border-radius:21px;border:0;background:#fff;padding:0 14px;outline:none;font-size:14px;min-width:0}
.sh-cin .r{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;flex:0 0 auto}
.sh-cin .snd{background:var(--brand);color:#fff}
.sh-cin .cam{color:var(--muted)}
.sh-rec{flex:1;height:42px;border-radius:21px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:13px;color:var(--red);font-weight:600}
.sh-rec .dot{width:9px;height:9px;border-radius:50%;background:var(--red);animation:pulse .8s infinite}
.sh-wave{flex:1;display:flex;align-items:center;gap:2px;height:24px}
.sh-wave i{flex:1;background:var(--brand);border-radius:2px;animation:wv .6s ease-in-out infinite alternate}
@keyframes wv{from{height:15%}to{height:100%}}
.sh-prop{margin-top:6px;border-top:1px solid var(--line-soft);padding-top:6px}
.sh-prop .it{display:flex;gap:8px;align-items:center;padding:5px 0;font-size:12.5px}
.sh-prop .it .pimg{width:36px;height:36px;border-radius:8px;flex:0 0 auto}
.sh-prop .it b{display:block;font-weight:600;line-height:1.25}
.sh-prop .tot{display:flex;justify-content:space-between;font-weight:800;padding:6px 0 2px;font-size:13.5px}
.sh-prop .bt{display:flex;gap:6px;margin-top:6px}
.sh-prop .bt button{flex:1;padding:9px 6px;border-radius:10px;font-size:12.5px;font-weight:700}
.sh-vf{margin:0 16px;height:470px;border-radius:22px;overflow:hidden;position:relative;background:#222}
.sh-vf>img{width:100%;height:100%;object-fit:cover}
.sh-vf .frame{position:absolute;inset:18px;border-radius:16px;box-shadow:0 0 0 999px rgba(0,0,0,.25);border:2px solid rgba(255,255,255,.85)}
.sh-vf .line{position:absolute;left:18px;right:18px;height:3px;background:linear-gradient(90deg,transparent,var(--gold),transparent);box-shadow:0 0 18px var(--gold);animation:scan 1.4s ease-in-out infinite alternate}
@keyframes scan{from{top:24px}to{top:calc(100% - 26px)}}
.sh-vf .bx{position:absolute;border:2px solid var(--gold);border-radius:6px;animation:fadeUp .3s both}
.sh-vf .bx span{position:absolute;left:-2px;top:-20px;background:var(--gold);color:#3A2B00;font-size:9.5px;font-weight:800;padding:2px 5px;border-radius:4px;white-space:nowrap}
.sh-vf .bx.red{border-color:#FF5A5A}.sh-vf .bx.red span{background:#FF5A5A;color:#fff}
.sh-shelf{position:absolute;inset:0;background:linear-gradient(#F0EEE9,#DCD7CE);display:flex;flex-direction:column;justify-content:space-around;padding:30px 20px}
.sh-shelf .rowx{display:flex;gap:5px;align-items:flex-end;border-bottom:8px solid #B9AE9C;padding-bottom:2px;height:100px}
.sh-shelf .bt1{flex:1;border-radius:7px 7px 3px 3px}
.sh-inv{position:absolute;inset:26px 22px;background:#FFFEF9;border-radius:4px;transform:rotate(-1.5deg);padding:16px 14px;font-size:9.5px;color:#333;font-family:Georgia,serif;box-shadow:0 8px 20px rgba(0,0,0,.35)}
.sh-inv h5{font-size:12px;margin:0 0 2px;text-align:center}
.sh-inv table td{padding:3px 2px;border-bottom:1px dashed #ccc;font-size:9.5px}
.sh-shut{width:72px;height:72px;border-radius:50%;border:5px solid #fff;background:var(--brand);box-shadow:0 0 0 2px var(--brand);margin:18px auto 0;display:grid;place-items:center;color:#fff}
.sh-seg2{display:flex;background:#fff;border-radius:12px;padding:4px;margin:0 16px 12px;box-shadow:var(--sh-1)}
.sh-seg2 button{flex:1;padding:9px;border-radius:9px;font-size:13px;font-weight:600;color:var(--muted)}
.sh-seg2 button.on{background:var(--brand);color:#fff}
.sh-tl{position:relative;padding-left:26px}
.sh-tl .s{position:relative;padding:0 0 16px}
.sh-tl .s::before{content:'';position:absolute;left:-19px;top:18px;bottom:-2px;width:2px;background:var(--line)}
.sh-tl .s:last-child::before{display:none}
.sh-tl .s.done::before{background:var(--brand)}
.sh-tl .s i{position:absolute;left:-26px;top:1px;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--line);display:grid;place-items:center;font-style:normal}
.sh-tl .s.done i{background:var(--brand);border-color:var(--brand);color:#fff}
.sh-tl .s.cur i{border-color:var(--brand);box-shadow:0 0 0 4px var(--brand-050)}
.sh-tl b{font-size:13px;display:block}.sh-tl span{font-size:11.5px;color:var(--muted)}
.sh-spin{width:14px;height:14px;border:2px solid var(--brand-100);border-top-color:var(--brand);border-radius:50%;animation:spin .8s linear infinite;display:inline-block;vertical-align:-2px}
.sh-ok{width:84px;height:84px;border-radius:50%;background:var(--green);color:#fff;display:grid;place-items:center;margin:26px auto 14px;animation:pop .4s;box-shadow:0 0 0 12px var(--green-bg)}
.sh-pay{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.sh-pay button{padding:7px 10px;border-radius:10px;border:1.5px solid var(--line);font-size:11.5px;font-weight:600;background:#fff}
.sh-pay button.on{border-color:var(--brand);background:var(--brand-050);color:var(--brand-700)}
.sh-otp{display:flex;gap:10px;justify-content:center;margin:18px 0}
.sh-otp span{width:52px;height:60px;border-radius:14px;background:#fff;border:2px solid var(--line);display:grid;place-items:center;font-size:24px;font-weight:800}
.sh-otp span.f{border-color:var(--brand)}
.sh-ent{background:#fff;border-radius:16px;padding:14px;border:2px solid var(--line);display:flex;gap:12px;align-items:center;margin-bottom:10px;width:100%;text-align:left}
.sh-ent.on{border-color:var(--brand);background:var(--brand-050)}
.sh-login{min-height:100%;background:linear-gradient(180deg,#E8EFFD,#F3F6F8 60%);padding:30px 22px}
.sh-login0{min-height:100%;display:flex;flex-direction:column;background:#fff}
.sh-hero{padding:14px 22px 40px;color:#fff;background:var(--grad-navy)}
.sh-hero .sm-logo{filter:drop-shadow(0 8px 16px rgba(0,0,0,.18));border-radius:16px}
.sh-hero .sh-big{margin-top:28px;font-size:27px}
.sh-hero p{color:rgba(255,255,255,.86);margin-top:10px;font-size:14px;line-height:1.45}
.wm.wm-w{color:#fff;font-size:20px}.wm.wm-w em{color:var(--gold)}.wm.wm-w small{color:rgba(255,255,255,.75)}
.sh-perks{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px}
.sh-perks span{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);padding:6px 11px;border-radius:999px;font-size:11.5px;font-weight:600;backdrop-filter:blur(4px)}
.sh-form{flex:1;background:#fff;border-radius:28px 28px 0 0;margin-top:-22px;padding:26px 22px 24px;position:relative;display:flex;flex-direction:column}
.sh-cc{font-size:12px;font-weight:800;color:var(--brand);background:var(--brand-050);padding:4px 7px;border-radius:7px;margin-right:2px}
.sh-skip{display:block;margin:16px auto 0;font-size:12.5px;font-weight:600;color:var(--muted)}
.sh-for{display:flex;align-items:center;gap:6px;margin-top:auto;padding:12px;border-radius:14px;background:var(--bg);font-size:11.5px;color:var(--muted);line-height:1.35}
.sh-for i{width:28px;height:28px;border-radius:9px;background:#fff;display:grid;place-items:center;color:var(--brand);flex:0 0 auto;font-style:normal}
.sh-big{font-size:26px;font-weight:800;letter-spacing:-.6px;line-height:1.15}
.sh-in{height:54px;border-radius:15px;border:2px solid var(--line);background:#fff;display:flex;align-items:center;padding:0 14px;gap:8px;font-size:17px;font-weight:700}
.sh-stars{display:flex;gap:8px;justify-content:center;margin:14px 0}
.sh-stars button svg{width:38px;height:38px}
.sh-nf{display:flex;gap:12px;padding:12px 16px;background:#fff;border-bottom:1px solid var(--line-soft)}
.sh-nf.u{background:#F4F7FF}
.sh-nf i{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;flex:0 0 auto;font-style:normal}
.sh-kv{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line-soft);font-size:13px}
.sh-kv:last-child{border-bottom:0}.sh-kv span{color:var(--muted)}.sh-kv b{text-align:right;font-weight:600}
.sh-gift{width:64px;height:64px;border-radius:16px;overflow:hidden;flex:0 0 auto;display:grid;place-items:center}
.sh-gift img{width:100%;height:100%;object-fit:cover}
.sh-n1{display:flex;gap:4px;margin:10px 0 4px}
.sh-n1 i{flex:1;height:26px;border-radius:7px;background:var(--line-soft);display:grid;place-items:center;font-style:normal;color:#fff}
.sh-n1 i.on{background:#1D5BE8}.sh-n1 i.free{background:var(--gold);color:#3A2B00}
.m-ibtn .nb{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:var(--red);color:#fff;font-size:10.5px;font-weight:700;display:grid;place-items:center;padding:0 4px;border:2px solid #fff}
.sh-push{position:absolute;left:10px;right:10px;top:46px;z-index:40;background:rgba(255,255,255,.97);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:18px;padding:11px 12px;display:flex;gap:10px;align-items:center;box-shadow:0 14px 34px rgba(10,28,63,.24);transform:translateY(-140%);opacity:0;transition:transform .4s cubic-bezier(.2,.8,.2,1),opacity .3s;text-align:left}
.sh-push.show{transform:none;opacity:1}
.sh-push>i{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:0 0 auto;font-style:normal}
.sh-push b{display:block;font-size:13px;line-height:1.3}.sh-push span{font-size:12px;color:var(--muted);line-height:1.35}
.sh-push small{font-size:10.5px;color:var(--muted2);align-self:flex-start}
.sh-run{margin:14px 16px 0;background:#fff;border-radius:18px;padding:12px 14px;box-shadow:var(--sh-1)}
.sh-run .it{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line-soft);width:100%;text-align:left}
.sh-run .it:first-of-type{border-top:0}
.sh-steps{display:flex;gap:3px;margin-top:5px}.sh-steps i{flex:1;height:4px;border-radius:3px;background:var(--line)}.sh-steps i.on{background:var(--brand)}
.sh-claim{border-radius:16px;padding:12px 14px;margin:12px 16px 0;font-size:12.5px;line-height:1.45}
.sh-paybox{display:flex;gap:10px;align-items:center;border-radius:14px;padding:11px 12px;font-size:12.5px;font-weight:600;margin-top:10px}
.sh-gift-l{color:var(--green);font-weight:700}
.sh-club{margin:12px 16px 0;border-radius:18px;padding:12px 14px;color:#fff;background:var(--horn-w) right -16px bottom -22px/104px auto no-repeat,linear-gradient(135deg,var(--l1),var(--l2));display:flex;gap:12px;align-items:center;width:calc(100% - 32px);text-align:left;box-shadow:0 8px 20px rgba(10,28,63,.16)}
.sh-club .ico{width:40px;height:40px;border-radius:13px;background:rgba(255,255,255,.2);display:grid;place-items:center;flex:0 0 auto}
.sh-club .bal{font-family:var(--f-display);font-size:19px;font-weight:600;letter-spacing:-.5px;line-height:1.15}
.sh-club .pb,.cl-hero .pb{height:5px;border-radius:5px;background:rgba(255,255,255,.3);margin-top:6px;overflow:hidden}.sh-club .pb i,.cl-hero .pb i{display:block;height:100%;background:#fff;border-radius:5px;transition:width .6s}
.cl-hero{margin:12px 16px;border-radius:22px;padding:18px;color:#fff;background:var(--horn-w) right -22px bottom -28px/160px auto no-repeat,linear-gradient(135deg,var(--l1),var(--l2));box-shadow:0 14px 30px rgba(10,28,63,.2)}
.cl-hero .big{font-family:var(--f-display);font-size:32px;font-weight:600;letter-spacing:-1px;line-height:1.1;margin-top:10px}
.cl-hero .pb{height:7px;margin-top:8px}
.cl-lv{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 16px 12px}
.cl-lv div{background:#fff;border-radius:14px;padding:9px 4px 8px;text-align:center;box-shadow:var(--sh-1);font-size:10.5px;line-height:1.3;color:var(--muted)}
.cl-lv div b{display:block;color:var(--ink);font-size:11.5px}
.cl-lv div.on{box-shadow:inset 0 0 0 2px var(--l1),var(--sh-1)}
.cl-lv i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;margin:0 auto 5px;background:linear-gradient(135deg,var(--l1),var(--l2));color:#fff;font-style:normal}
.cl-ms{display:flex;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line-soft)}.cl-ms:last-child{border-bottom:0}
.cl-ms>i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--gold-bg);color:#8A6500;flex:0 0 auto;font-style:normal}
.cl-ms.ok>i{background:var(--green-bg);color:var(--green)}
.cl-code{display:flex;align-items:center;gap:10px;border:1.5px dashed var(--brand-100);border-radius:14px;padding:10px 12px;margin-top:10px;background:var(--brand-050)}
.cl-code b{font-family:var(--f-display);letter-spacing:1px;flex:1;color:var(--brand-700)}
.sh-cb{display:flex;gap:8px;align-items:center;font-size:11.5px;font-weight:600;color:#8A6500;background:var(--gold-bg);padding:7px 10px;border-radius:10px;margin-top:8px}
`);

/* ---------------- состояние ---------------- */
let st, root;
const init = () => ({ stack: [{ s: 'login', p: {} }], login: 0, ent: 's1', point: 'pt1', cat: 'all', distF: null, sort: 'pop',
  ro: {}, roOff: {}, chat: null, props: {}, rec: false, ph: { mode: 'shelf', stage: 'view' }, pay: {}, useBonus: true, useCb: true, payCb: true, fav: {},
  ordTab: 'active', lastMade: [], q: '', sheet: null, rated: 0, fTerm: {} });
st = init();
const cur = () => st.stack[st.stack.length - 1];
const me = () => SM.shop('s1');
const debtsOpen = () => SM.debtsOf('s1').filter(d => SM.debtLeft(d) > 0);
const debtTotal = () => debtsOpen().reduce((s, d) => s + SM.debtLeft(d), 0);
const shopUnread = () => SM.notifs('shop').filter(n => n.u).length + (SM.S.flags.nSeen ? 0 : 3);
const NCOL = { coins: ['var(--gold-bg)', '#8A6500'], crown: ['var(--gold-bg)', '#8A6500'], users: ['var(--brand-050)', 'var(--brand)'], 'check-c': ['var(--green-bg)', 'var(--green)'], truck: ['var(--cyan-bg)', 'var(--cyan)'], clock: ['var(--amber-bg)', 'var(--amber)'], box: ['var(--brand-050)', 'var(--brand)'], gift: ['var(--gold-bg)', '#8A6500'], x: ['var(--red-bg)', 'var(--red)'], alert: ['var(--red-bg)', 'var(--red)'], shield: ['var(--violet-bg)', 'var(--violet)'], receipt: ['var(--brand-050)', 'var(--brand)'], card: ['var(--green-bg)', 'var(--green)'] };
const ngo = g => !g ? '' : g[0] === 'order' ? `Shop.openOrder('${g[1]}')` : `Shop.go('${g[0]}')`;
const myOrders = () => SM.orders().filter(o => o.shop === 's1');
const tm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const unitL = p => SM.unit(p.unit);
const daysTxt = n => SM.lang === 'en' ? (n === 1 ? 'tomorrow' : 'in ' + n + ' days') : SM.lang === 'kk' ? (n === 1 ? 'ертең' : n + ' күннен кейін') : (n === 1 ? 'завтра' : 'через ' + n + ' дня');
const dNum = n => SM.num(n, n < 10 ? 1 : 0);
/* вход по телефону: «7012345678» → «701 234 56 78», подписи клавиш как в iOS */
const fmtPhone = d => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(' ');
const KBL = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' };
const BKSP = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="m12.5 9.5 5 5m0-5-5 5"/></svg>';
let actx; const beep = () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = 'square'; o.frequency.value = 1850; g.gain.value = .04; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .07); } catch (e) {} };

/* ---------------- карта экранов для правой панели ---------------- */
const MAP = [
  { g: () => L('Вход', 'Кіру', 'Sign-in'), items: [['login', () => L('Активация по QR агента', 'Агент QR-ы арқылы белсендіру', 'Activation with the agent’s QR')]] },
  { g: () => L('Покупки', 'Сатып алу', 'Shopping'), items: [
    ['home', () => L('Главная', 'Басты бет', 'Home')], ['catalog', () => L('Каталог по категориям', 'Санаттар бойынша каталог', 'Catalogue by category')], ['search', () => L('Поиск', 'Іздеу', 'Search')],
    ['scan', () => L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')],
    ['product', () => L('Карточка товара', 'Тауар карточкасы', 'Product page'), { id: 'p01' }],
    ['promos', () => L('Акции брендов', 'Брендтер акциялары', 'Brand promotions')]] },
  { g: () => L('ИИ', 'ЖИ', 'AI'), items: [
    ['reorder', () => L('ИИ-дозаказ по остаткам', 'Қалдық бойынша ЖИ-тапсырыс', 'AI reorder by stock')],
    ['chat', () => L('Заказ в чате и голосом', 'Чатта және дауыспен тапсырыс', 'Chat & voice ordering')],
    ['photo', () => L('Заказ по фото полки / накладной', 'Сөре / жүкқұжат фотосы бойынша', 'Order from shelf / invoice photo')]] },
  { g: () => L('Заказы', 'Тапсырыстар', 'Orders'), items: [
    ['cart', () => L('Корзина: мин. заказ и оплата', 'Себет: ең аз тапсырыс және төлем', 'Cart: minimum and payment')], ['success', () => L('Заказ оформлен и забронирован', 'Тапсырыс рәсімделді және брондалды', 'Order placed and reserved')],
    ['orders', () => L('Мои заказы', 'Тапсырыстарым', 'My orders')], ['order', () => L('Статусы и доставка', 'Мәртебелер және жеткізу', 'Status and delivery'), null]] },
  { g: () => L('Бонусы и деньги', 'Бонустар және ақша', 'Bonuses & money'), items: [
    ['loyalty', () => L('Рейтинг, бонусы и розыгрыши', 'Рейтинг, бонустар және ұтыстар', 'Rating, bonuses and prize draws')], ['debts', () => L('Взаиморасчёт и счета', 'Өзара есеп және шоттар', 'Settlements and invoices')],
    ['factoring', () => L('Факторинг: закупки за счёт банка', 'Факторинг: банк есебінен сатып алу', 'Factoring: buy on the bank')]] },
  { g: () => L('Профиль', 'Профиль', 'Profile'), items: [
    ['notif', () => L('Уведомления', 'Хабарламалар', 'Notifications')], ['profile', () => L('Кабинет компании', 'Компания кабинеті', 'Company account')]] }
];
const NOTES = {
  login: () => L('Магазин активирует агент Sauda: показывает QR в своём приложении, владелец сканирует — компания, БИН и адрес уже заполнены. Дальше вход по номеру и коду из SMS.', 'Дүкенді Sauda агенті белсендіреді: өз қосымшасында QR көрсетеді, иесі сканерлейді — компания, БСН және мекенжай толтырылған. Әрі қарай нөмір мен SMS кодымен кіру.', 'A Sauda agent activates the shop: they show a QR in their app, the owner scans it, and the company, BIN and address are already filled in. After that, sign in with phone and SMS code.'),
  home: () => L('Главная по скелету Kaspi: компания и адрес, <b>поиск по названию, сканер штрихкода и ИИ-поиск</b>, баннер акций и розыгрыша, категории. Товара нет на складе — позиция скрыта сама.', 'Басты бет Kaspi қаңқасы бойынша: компания мен мекенжай, <b>атауы бойынша іздеу, штрихкод сканері және ЖИ-іздеу</b>, акциялар мен ұтыс баннері, санаттар. Тауар қоймада болмаса — позиция өзі жасырылады.', 'Home follows the Kaspi skeleton: company and address, <b>name search, barcode scanner and AI search</b>, promo and prize-draw banner, categories. Out-of-stock items hide themselves.'),
  catalog: () => L('Товары производителей <b>по цене завода</b>, без посредников. Поиск по категориям и брендам. Остатки обновляются каждые несколько секунд: нет товара — позиция скрыта.', 'Өндірушілер тауары <b>зауыт бағасымен</b>, делдалсыз. Санаттар мен брендтер бойынша іздеу. Қалдық бірнеше секунд сайын жаңарады: тауар жоқ — позиция жасырылады.', 'Producers’ goods <b>at factory price</b>, no middlemen. Browse by category and brand. Stock refreshes every few seconds: out of stock means hidden.'),
  search: () => L('Поиск по названию, бренду и штрихкоду. Не нашли — один тап, и вопрос уходит ИИ-помощнику.', 'Атауы, бренді және штрихкоды бойынша іздеу. Таппасаңыз — бір басу, сұрақ ЖИ-көмекшіге кетеді.', 'Search by name, brand and barcode. Nothing found? One tap sends it to the AI assistant.'),
  scan: () => L('<b>Сканер как на кассе</b>: камера читает штрихкод, товар сразу падает в список, количество — кнопками. Так магазин собирает заказ прямо у полки за минуту.', '<b>Кассадағыдай сканер</b>: камера штрихкодты оқиды, тауар бірден тізімге түседі, саны — батырмалармен. Дүкен тапсырысты сөренің жанында бір минутта жинайды.', '<b>A till-style scanner</b>: the camera reads the barcode, the item drops into the list, quantity via buttons. The shop builds an order at the shelf in a minute.'),
  product: () => L('Поставщик для магазина один — <b>Sauda Market</b>: цена производителя, живой остаток, доставка завтра, оплата при получении. Какой завод отгружает товар, видит только Sauda.', 'Дүкен үшін жеткізуші біреу — <b>Sauda Market</b>: өндіруші бағасы, нақты қалдық, ертең жеткізу, алғанда төлеу. Тауарды қай зауыт жөнелтетінін тек Sauda көреді.', 'There is one supplier for the shop — <b>Sauda Market</b>: factory price, live stock, next-day delivery, pay on delivery. Only Sauda sees which factory ships it.'),
  promos: () => L('Акции брендов: <b>«купи 10 — 11-й бесплатно»</b>, накопительная «100 блоков за год — путёвка в хадж», холодильник при закупке от 10 млн ₸. Скидки производителей идут в бонусы магазина.', 'Брендтер акциялары: <b>«10 ал — 11-сі тегін»</b>, «жылына 100 блок — қажылыққа жолдама», 10 млн ₸-ден сатып алғанда тоңазытқыш. Өндірушілер жеңілдігі дүкен бонусына түседі.', 'Brand promotions: <b>“buy 10, get the 11th free”</b>, “100 cases a year — a Hajj trip”, a fridge for ₸10M of purchases. Producer discounts turn into shop bonuses.'),
  reorder: () => L('Логика из брифа: <b>«продаёшь 10 блоков колы в день, привоз завтра — пора заказать»</b>. Остатки приходят из кассы, ИИ считает дни до нуля и количество.', 'Брифтегі логика: <b>«күніне 10 блок кола сатасыз, ертең жеткізіледі — тапсырыс беру уақыты»</b>. Қалдық кассадан келеді, ЖИ нөлге дейінгі күнді және санын есептейді.', 'From the brief: <b>“you sell 10 cases of cola a day, delivery is tomorrow — time to order”</b>. Stock comes from the till; AI counts days to zero and the quantity.'),
  chat: () => L('Пользователи сейчас заказывают в WhatsApp — поэтому чат выглядит как WhatsApp. Пишите или говорите голосом: «колу 30 и молоко 20» — <b>ИИ сам соберёт корзину</b> и проверит минимальный заказ.', 'Пайдаланушылар қазір WhatsApp-та тапсырыс береді — сондықтан чат WhatsApp сияқты. Жазыңыз не айтыңыз: «кола 30 және сүт 20» — <b>ЖИ себетті өзі жинайды</b> және ең аз тапсырысты тексереді.', 'Shops order on WhatsApp today, so the chat looks like WhatsApp. Type or say “cola 30 and milk 20” and <b>AI builds the cart</b> and checks the minimum order.'),
  photo: () => L('Сфотографировал полку — ИИ нашёл пустые места. Сфотографировал старую накладную — ИИ перенёс позиции и показал экономию.', 'Сөрені суретке түсірдіңіз — ЖИ бос орындарды тапты. Ескі жүкқұжатты түсірдіңіз — ЖИ позицияларды көшіріп, үнемді көрсетті.', 'Snap the shelf and AI finds the gaps. Snap an old invoice and AI copies the lines and shows the savings.'),
  cart: () => L('Минимальный заказ <b>280 000 ₸ ≈ $550</b>. Оплата при получении: наличные, карта курьеру, Kaspi QR, перевод по счёту — или удалённо через Kaspi, как в приложении Kaspi. Есть факторинг.', 'Ең аз тапсырыс <b>280 000 ₸ ≈ $550</b>. Алғанда төлеу: қолма-қол, курьерге карта, Kaspi QR, шот бойынша аударым — немесе Kaspi арқылы қашықтан. Факторинг бар.', 'Minimum order <b>₸280,000 ≈ $550</b>. Pay on delivery: cash, card to the courier, Kaspi QR, bank transfer — or remotely via Kaspi, as in the Kaspi app. Factoring is available.'),
  success: () => L('В момент заказа <b>товар бронируется у производителя</b>, а заказ уходит в 1С Sauda. К 17–18:00 Sauda отправляет заводам сводный заказ, ночью склад принимает машины.', 'Тапсырыс кезінде <b>тауар өндірушіде брондалады</b>, тапсырыс Sauda 1С-іне кетеді. 17–18:00-ге дейін Sauda зауыттарға жиынтық тапсырыс жібереді, түнде қойма көліктерді қабылдайды.', 'At checkout <b>the stock is reserved at the producer</b> and the order goes into Sauda 1C. By 17–18:00 Sauda sends factories a consolidated order; at night the warehouse receives the trucks.'),
  orders: () => L('Все заказы в одном списке. Видно, откуда пришёл заказ: приложение, сканер, ИИ-чат, дозаказ, фото или агент.', 'Барлық тапсырыс бір тізімде. Тапсырыс қайдан келгені көрінеді: қосымша, сканер, ЖИ-чат, тапсырыс, фото немесе агент.', 'All orders in one list, with the source shown: app, scanner, AI chat, reorder, photo or agent.'),
  order: () => L('Статусы: забронирован → собирается на складе → в машине, ячейка № → доставлен. Курьер принимает оплату и подпись на планшете — заказ закрывается сам.', 'Мәртебелер: брондалды → қоймада жиналуда → көлікте, ұяшық № → жеткізілді. Курьер төлем мен планшеттегі қолтаңбаны алады — тапсырыс өзі жабылады.', 'Statuses: reserved → picking → in the van, cell No. → delivered. The courier takes payment and a signature on the tablet, and the order closes itself.'),
  factoring: () => L('<b>Факторинг</b>: банк-партнёр сразу оплачивает заказ, магазин возвращает деньги через 30, 60 или 90 дней. Лимит считает ИИ-скоринг по истории закупок и оплат.', '<b>Факторинг</b>: серіктес банк тапсырысты бірден төлейді, дүкен ақшаны 30, 60 не 90 күннен кейін қайтарады. Лимитті ЖИ-скоринг сатып алу мен төлем тарихы бойынша есептейді.', '<b>Factoring</b>: the partner bank pays for the order at once; the shop repays in 30, 60 or 90 days. AI scoring sets the limit from purchase and payment history.'),
  loyalty: () => L('Рейтинг магазина по закупкам за месяц: <b>Бронза 1% → Серебро 1,5% → Золото 3% → Платина 5%</b> бонусами из скидок производителей. Баллы — на розыгрыши: iPhone, холодильник, сертификаты.', 'Дүкен рейтингі айлық сатып алу бойынша: <b>Қола 1% → Күміс 1,5% → Алтын 3% → Платина 5%</b> өндірушілер жеңілдігінен бонус. Ұпайлар — ұтыстарға: iPhone, тоңазытқыш, сертификаттар.', 'Shop rating by monthly purchases: <b>Bronze 1% → Silver 1.5% → Gold 3% → Platinum 5%</b> in bonuses from producer discounts. Points go to prize draws: iPhone, fridge, vouchers.'),
  debts: () => L('Взаиморасчёт с Sauda: счета по переводу, возвраты и оплаты курьеру — в одном месте. Счёт можно оплатить через Kaspi.', 'Sauda-мен өзара есеп: аударым шоттары, қайтарулар және курьерге төлемдер — бір жерде. Шотты Kaspi арқылы төлеуге болады.', 'Settlements with Sauda: transfer invoices, returns and courier payments in one place. Invoices can be paid via Kaspi.'),
  notif: () => L('Пуши о статусах, напоминания ИИ о заканчивающихся товарах, акциях, бонусах и розыгрышах.', 'Мәртебелер, бітіп жатқан тауарлар, акциялар, бонустар және ұтыстар туралы пуштар.', 'Pushes about statuses, AI reminders on running-low items, promos, bonuses and prize draws.'),
  profile: () => L('Юрлицо, несколько точек, сотрудники с ролями, подключённая касса, рейтинг Sauda Club и факторинг.', 'Заңды тұлға, бірнеше нүкте, рөлдері бар қызметкерлер, қосылған касса, Sauda Club рейтингі және факторинг.', 'Legal entity, several points, staff with roles, the connected till, the Sauda Club rating and factoring.')
};

/* ---------------- общие куски ---------------- */
const hdr = (title, o = {}) => `<div class="m-hdr">${o.noBack ? '' : `<button class="m-back" onclick="Shop.back()">${ic('chev-l', 20)}</button>`}<h2>${title}</h2>${o.right || ''}</div>`;
const qtyCtl = (pid, dist, q, lt, w) => `<div class="qty ${lt ? 'lt' : ''} ${w ? 'w' : ''}" onclick="event.stopPropagation()"><button onclick="Shop.q('${pid}','${dist}',-1)">${ic('minus', 16)}</button><b>${q}</b><button onclick="Shop.q('${pid}','${dist}',1)">${ic('plus', 16)}</button></div>`;
const addCtl = (p, of, w) => { const q = SM.cart.qty(p.id, of.dist); return q ? qtyCtl(p.id, of.dist, q, 0, w) : w ? `<button class="m-add" onclick="event.stopPropagation();Shop.q('${p.id}','${of.dist}',${of.minQty})">${ic('cart', 15)}${L('В корзину', 'Себетке', 'Add to cart')}</button>` : `<button class="m-plus" onclick="event.stopPropagation();Shop.q('${p.id}','${of.dist}',${of.minQty})">${ic('plus', 18)}</button>`; };
const promoFor = pid => SM.promosAll().find(pr => pr.pids && pr.pids.includes(pid));
const termsOf = id => ({ d3: 30, d4: 30 })[id] || 14;
const capF = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const tile = (p, cls) => {
  if (!SM.inStock(p)) return '';
  const of = SM.bestOffer(p); const pr = promoFor(p.id); const q = SM.cart.qty(p.id, of.dist); const b = SM.brand(p.brand);
  const off = of.old ? Math.round(100 - 100 * of.price / of.old) : 0; const bon = Math.round(of.price * SM.level().earn / 100);
  const tag = p.hit ? `<span class="q-tag">${L('Хит продаж', 'Хит', 'Bestseller')}</span>` : pr ? `<span class="q-tag g">${ic('gift', 10)}${L('Акция', 'Акция', 'Promo')}</span>` : '';
  return `<div class="q-tile k7 ${cls || ''}" onclick="Shop.go('product',{id:'${p.id}'})">
    <div class="ph">${tag}${off ? `<span class="q-off">−${off}%</span>` : ''}<button class="fav ${st.fav[p.id] ? 'on' : ''}" onclick="event.stopPropagation();Shop.fav('${p.id}')" aria-label="${L('В избранное', 'Таңдаулыға', 'Favourite')}">${ic('heart', 16)}</button>${SM.pimg(p)}</div>
    <div class="nm">${esc(SM.pname(p))}</div>
    <div class="mt"><i>★</i><b>${b.rating}</b><span>(${SM.num(b.reviews)})</span></div>
    <div class="pr"><b>${SM.money(of.price)}</b>${of.old ? `<s>${SM.money(of.old)}</s>` : ''}</div>
    <div class="pu">${SM.money(Math.round(of.price / p.per))} ${L('за шт.', 'данасы', 'per pc')} · ${unitL(p)} ${p.per} ${L('шт', 'дана', 'pcs')}</div>
    <span class="dfr">+${SM.money(bon)} ${L('бонусами', 'бонуспен', 'in bonus')}</span>
    <div class="ad">${q ? qtyCtl(p.id, of.dist, q) : `<button class="q-buy" onclick="event.stopPropagation();Shop.q('${p.id}','${of.dist}',${of.minQty})">${ic('cart', 15)}${L('В корзину', 'Себетке', 'Add to cart')}</button>`}</div></div>`;
};
const srcChip = s => `<span class="badge plain ${s === 'app' ? 'b-gray' : 'b-gold'}">${s !== 'app' ? ic('sparkle', 11) : ''}${SM.tx(SM.D.sources[s])}</span>`;
const sheet = html => `<div class="m-sheet-ov" onclick="if(event.target===this)Shop.closeSheet()"><div class="m-sheet">${html}</div></div>`;

/* ================= ЭКРАНЫ ================= */
const S = {};

S.login = () => {
  const step = st.login; const ag = SM.agent('a1'); const sh = me();
  if (step === 0) { const ph = SM.photo('shelf'); return `<div class="sh-login0 fl m-fade">
    <div class="fl-hero">${ph ? `<img src="${ph}" alt="">` : ''}${SM.lockup(58)}</div>
    <div class="fl-b">
      <h1 class="fl-h">${L('Добро пожаловать в Sauda', 'Sauda-ға қош келдіңіз', 'Welcome to Sauda')}</h1>
      <p class="fl-sub">${L('Товары производителей — напрямую в ваш магазин', 'Өндірушілер тауары — тікелей дүкеніңізге', 'Producers’ goods — straight to your shop')}</p>
      <div class="fl-act">
        <button class="m-btn btn-p" onclick="Shop.login(1)">${ic('qr', 19)}${L('Сканировать QR агента', 'Агент QR-ын сканерлеу', 'Scan the agent’s QR')}</button>
        <button class="m-btn btn-o" onclick="Shop.login(3)">${L('Войти по номеру телефона', 'Телефон нөмірімен кіру', 'Sign in with phone number')}</button>
        <button class="sh-skip" onclick="Shop.login(9)">${L('Пропустить демо-вход', 'Демо-кіруді өткізу', 'Skip demo sign-in')}</button>
        <p class="fl-legal">${L('Продолжая, вы принимаете <a>оферту</a> и <a>политику конфиденциальности</a>', 'Жалғастыра отырып, сіз <a>офертаны</a> және <a>құпиялылық саясатын</a> қабылдайсыз', 'By continuing, you accept the <a>offer</a> and <a>privacy policy</a>')}</p>
      </div>
    </div></div>`; }
  if (step === 3) { const n = st.phone || '';
    return `<div class="ln m-fade">
    <button class="m-back" onclick="Shop.login(0)" aria-label="${L('Назад', 'Артқа', 'Back')}">${ic('chev-l', 20)}</button>
    <h1 class="ln-h">${L('Номер телефона', 'Телефон нөмірі', 'Phone number')}</h1>
    <p class="ln-sub">${L('Отправим код подтверждения по SMS', 'Растау кодын SMS арқылы жібереміз', 'We’ll text you a verification code')}</p>
    <div class="ln-row">
      <div class="ln-cc"><small>${L('Страна', 'Ел', 'Country')}</small><b>🇰🇿 +7</b></div>
      <div class="ln-num ${n ? 'has' : ''}"><small>${L('Номер телефона', 'Телефон нөмірі', 'Phone number')}</small><b id="lnNum">${n ? fmtPhone(n) : '<span>700 000 00 00</span>'}</b><i></i></div>
    </div>
    <button class="m-btn btn-p ln-go" id="lnGo" ${n.length === 10 ? '' : 'disabled'} onclick="Shop.login(4)">${L('Продолжить', 'Жалғастыру', 'Continue')}</button>
    <div class="ln-kb">${['1','2','3','4','5','6','7','8','9','',  '0','⌫'].map(k => k ? `<button onclick="Shop.key('${k}')"${k === '⌫' ? ` aria-label="${L('Стереть', 'Өшіру', 'Delete')}"` : ''}>${k === '⌫' ? BKSP :`<b>${k}</b><small>${KBL[k] || ''}</small>`}</button>` : '<span></span>').join('')}</div>
  </div>`; }
  if (step === 1) return `<div class="sc-cam m-fade"><div class="sc-top"><button class="m-back" onclick="Shop.login(0)">${ic('chev-l', 20)}</button><b>${L('QR агента Sauda', 'Sauda агентінің QR-ы', 'Sauda agent QR')}</b><span style="width:40px"></span></div>
    <div class="sc-view qr">${SM.photo('shelf') ? `<img src="${SM.photo('shelf')}" alt="">` : ''}<div class="sc-frame sq on"><i></i><i></i><i></i><i></i><em></em><span class="qrimg">${SM.qr('a1-s1', 150)}</span></div>
    <div class="sc-hint">${L('Наведите камеру на QR в телефоне агента', 'Камераны агент телефонындағы QR-ға бағыттаңыз', 'Point the camera at the QR on the agent’s phone')}</div></div>
    <div class="sc-list"><div class="row" style="gap:12px">${ic('info', 18)}<p class="xs mut" style="margin:0;line-height:1.5">${L('Агент Sauda приезжает в магазин, проверяет документы и показывает QR. Без агента магазин подключить нельзя — так мы проверяем каждую точку.', 'Sauda агенті дүкенге келіп, құжаттарды тексеріп, QR көрсетеді. Агентсіз дүкенді қосу мүмкін емес — әр нүктені осылай тексереміз.', 'A Sauda agent visits the shop, checks the documents and shows a QR. Shops can’t join without an agent — that’s how every outlet is verified.')}</p></div></div></div>`;
  if (step === 2) return `<div class="sh-login m-fade">
    <button class="m-back" onclick="Shop.login(0)">${ic('chev-l', 20)}</button>
    <div class="sh-big" style="margin-top:18px">${L('Магазин найден', 'Дүкен табылды', 'Shop found')}</div>
    <p class="mut" style="margin:8px 0 16px">${L('Агент уже внёс данные — проверьте и активируйте', 'Агент деректерді енгізді — тексеріп, белсендіріңіз', 'The agent has entered the details — check them and activate')}</p>
    <div class="m-card" style="margin:0 0 12px;width:auto"><div class="row"><span class="sh-av">${ic('building', 20)}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(sh.name))}</b><div class="xs mut">${esc(SM.nm(sh.legal))}</div></div>${ic('check-c', 22)}</div>
      <div class="sh-kv"><span>${L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN')}</span><b>${sh.bin}</b></div><div class="sh-kv"><span>${L('Адрес', 'Мекенжай', 'Address')}</span><b>${esc(SM.nm(sh.district))}</b></div><div class="sh-kv"><span>${L('Владелец', 'Иесі', 'Owner')}</span><b>${esc(SM.nm(sh.owner))}</b></div><div class="sh-kv"><span>${L('Касса', 'Касса', 'Till')}</span><b>${esc(sh.pos || '—')}</b></div></div>
    <div class="m-card" style="margin:0 0 12px;width:auto"><div class="row"><span class="sh-av" style="background:var(--brand-050);color:var(--brand)">${esc(ag.name.split(' ').map(x => x[0]).join(''))}</span><div style="flex:1"><b class="sm">${esc(SM.nm(ag.name))}</b><div class="xs mut">${L('Агент Sauda · подключил вас', 'Sauda агенті · сізді қосты', 'Sauda agent · onboarded you')} · ${esc(SM.nm(ag.zone))}</div></div></div></div>
    <label class="row xs" style="gap:8px;margin:4px 0 14px;color:var(--ink-2)"><span class="tgl on" style="pointer-events:none"></span>${L('Принимаю оферту Sauda и согласие на обработку данных', 'Sauda офертасын және деректерді өңдеуге келісімді қабылдаймын', 'I accept the Sauda offer and data processing consent')}</label>
    <button class="m-btn btn-p" onclick="Shop.login(9)">${L('Активировать магазин', 'Дүкенді белсендіру', 'Activate the shop')}</button></div>`;
  return `<div class="sh-login m-fade">
    <button class="m-back" onclick="Shop.login(3)">${ic('chev-l', 20)}</button>
    <div class="sh-big" style="margin-top:22px">${L('Введите код из SMS', 'SMS кодын енгізіңіз', 'Enter the SMS code')}</div>
    <p class="mut" style="margin-top:8px">${L('Отправили на', 'Жіберілді:', 'Sent to')} +7 ${fmtPhone(st.phone && st.phone.length === 10 ? st.phone : '7012345678')}</p>
    <div class="sh-otp"><span class="f">4</span><span class="f">8</span><span class="f">1</span><span class="f">5</span></div>
    <button class="m-btn btn-p" onclick="Shop.login(9)">${L('Войти', 'Кіру', 'Sign in')}</button>
    <p class="sm mut" style="text-align:center;margin-top:14px">${L('Отправить повторно через 0:42', 'Қайта жіберу 0:42 кейін', 'Resend in 0:42')}</p></div>`;
};

const clubStrip = () => { const lv = SM.level(), nx = SM.nextLevel(); const v = SM.vol90('s1'); const pc = nx ? Math.min(100, 100 * (v - lv.from) / (nx.from - lv.from)) : 100;
  return `<button class="q-club m-fade" onclick="Shop.go('loyalty')"><span class="lv" style="--l1:${lv.c1};--l2:${lv.c2}">${ic(lv.ic, 20)}</span><div class="tx"><div class="t"><b>Sauda Club · ${SM.lvlName(lv)}</b><em>${L('кешбек', 'кешбэк', 'cashback')} ${SM.pct(lv.earn)}</em></div>
    ${nx ? `<div class="pb"><i style="width:${pc.toFixed(1)}%"></i></div><div class="s">${L('До уровня', 'Деңгейге дейін', 'To')} ${SM.lvlName(nx)} — ${SM.money(nx.from - v)}${nx.from - v <= SM.dist('sm').minOrder ? ' · ' + L('один заказ!', 'бір тапсырыс!', 'one order away!') : ''}</div>` : `<div class="s">${L('Максимальный уровень', 'Ең жоғары деңгей', 'Top level')}</div>`}</div>
    <div class="bal"><small>${L('на счёте', 'шотта', 'balance')}</small><b>${SM.money(SM.cbBal())}</b></div></button>`; };
const rfBanner = () => { const r = SM.D.raffles[0];
  return `<button class="sh-bn rf" onclick="Shop.go('loyalty')"><span class="ad">Sauda Club</span><small class="ey">${L('Розыгрыш за баллы', 'Ұпайға ұтыс', 'Points prize draw')}</small><b>${esc(SM.tx(r.t))}</b><span class="rf-ph">${ic('phone', 64, 1.3)}</span><span class="cta">${L('У вас', 'Сізде', 'You have')} ${SM.num(SM.pts())} ${L('баллов', 'ұпай', 'points')}${ic('arrow-r', 14)}</span></button>`; };
const CATP = { drinks: 'p01', water: 'p08', dairy: 'p11', snacks: 'p16', tea: 'p20', grocery: 'p24', chem: 'p30', frozen: 'p26' };
const CATBG = { drinks: '#EAF1FF', water: '#E3F4FB', dairy: '#EEF1F8', snacks: '#FFF3D9', tea: '#F4ECE2', grocery: '#FFF2DE', chem: '#E6F5EC', frozen: '#E6F1FA' };
const catPic = c => { const p = SM.prod(CATP[c.id]) || SM.D.products.find(x => x.cat === c.id && SM.photo(x.img || x.id)); const src = p && SM.photo(p.img || p.id); return src ? `<img src="${src}" alt="">` : `<i>${ic(c.ic, 26, 1.6)}</i>`; };
S.home = () => {
  const pt = SM.D.me.points.find(x => x.id === st.point);
  const ads = SM.D.ads.filter(a => a.slot === 'home');
  const freq = ['p01', 'p06', 'p09', 'p13', 'p18', 'p02'].map(SM.prod);
  const nd = debtsOpen().slice().sort((a, b) => a.due < b.due ? -1 : 1)[0];
  const unread = shopUnread();
  const sh = me();
  return `<div class="m-fade q-home">
  <div class="k-top">
    <div class="k-co"><button class="k-ava" onclick="Shop.go('profile')" aria-label="${L('Профиль', 'Профиль', 'Profile')}">${esc(SM.nm(sh.name).replace(/^[^«"]*[«"]?/, '').slice(0, 1) || 'Б')}${esc(SM.nm(sh.owner).split(' ').map(x => x[0]).join('').slice(1, 2) || '')}</button>
      <button class="k-cot" onclick="Shop.sheet('point')"><b>${esc(SM.nm(sh.name))}</b><small>${ic('map', 13)}<span>${esc(SM.nm(pt.addr))}, ${esc(SM.nm(sh.city))}</span>${ic('chev-d', 13)}</small></button>
      <button class="m-ibtn" onclick="Shop.go('notif')" aria-label="${L('Уведомления', 'Хабарламалар', 'Notifications')}">${ic('bell', 21)}${unread ? `<span class="nb">${unread}</span>` : ''}</button></div>
    <div class="k-srch"><div class="k-q" onclick="Shop.go('search')">${ic('search', 18)}<span>${L('Поиск товара по названию', 'Тауарды атауы бойынша іздеу', 'Search products by name')}</span><button class="k-bc" onclick="event.stopPropagation();Shop.go('scan')" aria-label="${L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')}">${ic('barcode', 19)}</button></div>
      <button class="k-ai" onclick="Shop.aiSearch()">${ic('sparkle', 17)}${L('ИИ-поиск', 'ЖИ-іздеу', 'AI search')}</button></div>
  </div>
  <div class="sh-heroc"><div class="m-hs sh-hhs" onscroll="Shop.hsDot(this)">${rfBanner()}${ads.map(a => { const src = SM.photo(a.img); const b = SM.brand(a.brand);
    return `<button class="sh-bn" onclick="Shop.go('promos')">${src ? `<img src="${src}" alt="">` : ''}<span class="ad">${L('Реклама', 'Жарнама', 'Ad')}</span><small class="ey">${esc(b.name)}</small><b>${esc(SM.tx(a.t))}</b><span class="cta">${L('Заказать', 'Тапсырыс беру', 'Order now')}${ic('arrow-r', 14)}</span></button>`; }).join('')}</div>
    <div class="sh-dots"><i class="on"></i>${ads.map(() => '<i></i>').join('')}</div></div>
  <div class="m-sec"><h3>${L('Категории', 'Санаттар', 'Categories')}</h3><button onclick="Shop.tab('catalog')">${L('Все', 'Барлығы', 'All')}</button></div>
  <div class="q-cats k7">${SM.D.cats.map(c => `<button onclick="Shop.cat('${c.id}')"><span class="im" style="--cb:${CATBG[c.id]}">${catPic(c)}</span><span class="t">${esc(SM.tx(c))}</span></button>`).join('')}</div>
  ${weekDeal()}
  <div class="m-sec"><h3>${L('Часто заказываете', 'Жиі тапсырыс бересіз', 'You often order')}</h3><button onclick="Shop.tab('catalog')">${L('Каталог', 'Каталог', 'Catalogue')}</button></div>
  <div class="m-hs q-hs">${freq.map(p => tile(p, 'sh-hs-t')).join('')}</div>
  <div class="m-sec"><h3>${L('Мои акции', 'Менің акцияларым', 'My promotions')}</h3><button onclick="Shop.go('promos')">${L('Все', 'Барлығы', 'All')}</button></div>
  <div class="m-hs">${SM.promosAll().filter(p => p.target).map(pr => { const v = SM.promoProgress(pr); const pc = pr.type === 'nplus1' ? 100 * (v % pr.target) / pr.target : 100 * v / pr.target;
    return `<button class="sh-pr" onclick="Shop.go('promos')"><div class="h">${SM.blogo(pr.brand, 38)}<b>${esc(SM.tx(pr.t))}</b></div>${SM.bar(pc, pr.color)}<div class="xs mut" style="margin-top:6px">${promoProgTxt(pr)}</div></button>`; }).join('')}</div>
  ${nd ? `<button class="sh-strip" onclick="Shop.go('debts')">${ic('clock', 20)}<div style="flex:1">${L('Долг', 'Қарыз', 'Debt')} <b>${SM.money(debtTotal())}</b> · ${L('ближайший платёж', 'жақын төлем', 'next payment')} ${SM.date(nd.due)}</div>${ic('chev-r', 18)}</button>` : ''}
  <div style="height:20px"></div></div>`;
};
const weekDeal = () => {
  const offs = SM.D.products.filter(p => p.offers.some(o => o.old)); const pct = Math.max(5, ...offs.map(p => Math.max(...p.offers.filter(o => o.old).map(o => Math.round(100 - 100 * o.price / o.old)))));
  const pics = (offs.length >= 3 ? offs : SM.D.products.filter(p => p.hit)).slice(0, 3);
  return `<button class="q-deal" onclick="Shop.go('promos')"><div class="tx"><small>${L('Предложение недели', 'Апта ұсынысы', 'Deal of the week')}</small><b>${L(`Скидки до ${pct}%`, `${pct}%-ға дейін жеңілдік`, `Up to ${pct}% off`)}</b><span>${L('и подарки по акциям брендов', 'және брендтер акцияларындағы сыйлықтар', 'plus gifts in brand promos')}</span><em>${L('Смотреть', 'Қарау', 'See deals')}${ic('arrow-r', 14)}</em></div><div class="im">${pics.map(p => SM.pimg(p)).join('')}</div></button>`;
};
const promoProgTxt = pr => {
  const v = SM.promoProgress(pr);
  if (pr.type === 'nplus1') { const r = v % pr.target; return `${r} ${L('из', '/', 'of')} ${pr.target} ${SM.unit(pr.unit)} · ${L('ещё', 'тағы', 'more')} ${pr.target - r} ${L('до подарка', 'сыйлыққа дейін', 'to the free one')}`; }
  if (pr.unit === 'money') return `${SM.moneyK(v)} ${L('из', '/', 'of')} ${SM.moneyK(pr.target)}`;
  return `${v} ${L('из', '/', 'of')} ${pr.target} ${SM.unit(pr.unit)}`;
};

S.catalog = () => {
  let list = (SM.S.products || []).filter(p => p.offers && SM.isLive(p)).concat(SM.D.products);
  if (st.cat !== 'all') list = list.filter(p => p.cat === st.cat);
  if (st.distF) list = list.filter(p => p.brand === st.distF);
  list = list.filter(p => SM.inStock(p));
  if (st.sort === 'cheap') list = list.slice().sort((a, b) => SM.bestOffer(a).price - SM.bestOffer(b).price);
  if (st.sort === 'pop') list = list.slice().sort((a, b) => (b.hit ? 1 : 0) - (a.hit ? 1 : 0));
  return `${hdr(L('Каталог', 'Каталог', 'Catalogue'), { noBack: true, right: `<button class="m-ibtn" onclick="Shop.go('search')">${ic('search', 20)}</button><button class="m-ibtn" onclick="Shop.sheet('filter')">${ic('filter', 19)}${st.distF ? '<span class="dot"></span>' : ''}</button>` })}
  <div class="sh-chips"><button class="chip ${st.cat === 'all' ? 'on' : ''}" onclick="Shop.cat('all',1)">${L('Все', 'Барлығы', 'All')}</button>${SM.D.cats.map(c => `<button class="chip ${st.cat === c.id ? 'on' : ''}" onclick="Shop.cat('${c.id}',1)"><span class="ct" style="--cb:${CATBG[c.id]}">${catPic(c)}</span>${esc(SM.tx(c))}</button>`).join('')}</div>
  <div class="row" style="padding:12px 16px 10px;justify-content:space-between"><span class="sm mut">${list.length} ${L('товаров', 'тауар', 'products')}${st.distF ? ' · ' + esc(SM.brand(st.distF).name) : ''}</span>
    <div class="row" style="gap:4px">${[['pop', L('Популярные', 'Танымал', 'Popular')], ['cheap', L('Дешевле', 'Арзанырақ', 'Cheapest')]].map(s => `<button class="chip ${st.sort === s[0] ? 'on' : ''}" style="padding:5px 10px" onclick="Shop.sort('${s[0]}')">${s[1]}</button>`).join('')}</div></div>
  <div class="sh-grid m-fade">${list.map(p => tile(p)).join('')}</div>`;
};

S.search = () => {
  const q = st.q.trim().toLowerCase();
  const res = q ? SM.D.products.filter(p => [p.n.ru, p.n.kk, p.n.en, SM.brand(p.brand).name, p.barcode].join(' ').toLowerCase().includes(q)) : [];
  const recent = [L('кола', 'кола', 'cola'), 'Elma', L('молоко', 'сүт', 'milk'), 'Fairy'];
  return `${hdr(L('Поиск', 'Іздеу', 'Search'))}
  <div style="padding:0 16px 12px;background:#fff"><div class="m-search">${ic('search', 18)}<input id="shQ" value="${esc(st.q)}" placeholder="${L('Например: кола, Ақ Қар, 5449000000439', 'Мысалы: кола, Ақ Қар', 'E.g. cola, Ak Kar, 5449000000439')}" oninput="Shop.qs(this.value)" autofocus>${ic('barcode', 18)}</div></div>
  ${!q ? `<div class="m-sec"><h3 style="font-size:14px">${L('Недавние запросы', 'Соңғы сұраулар', 'Recent searches')}</h3></div><div class="chips" style="padding:0 16px">${recent.map(r => `<button class="chip" onclick="Shop.qs('${r}',1)">${ic('history', 14)}${r}</button>`).join('')}</div>
    <div class="m-sec"><h3 style="font-size:14px">${L('Хиты недели', 'Апта хиттері', 'Top this week')}</h3></div><div class="sh-grid">${SM.D.products.filter(p => p.hit).slice(0, 4).map(p => tile(p)).join('')}</div>`
  : res.length ? `<div class="sm mut" style="padding:12px 16px 10px">${L('Найдено', 'Табылды', 'Found')}: ${res.length}</div><div class="sh-grid">${res.map(p => tile(p)).join('')}</div>`
  : `<div class="empty">${ic('search', 40)}<div class="b7" style="color:var(--ink)">${L('Ничего не нашли', 'Ештеңе табылмады', 'Nothing found')}</div><p class="sm" style="margin:6px 0 14px">${L('Спросите ИИ-помощника — он подберёт замену', 'ЖИ-көмекшіден сұраңыз — ол балама табады', 'Ask the AI assistant — it will suggest a substitute')}</p><button class="btn btn-p" onclick="Shop.askAI()">${ic('sparkle', 16)}${L('Спросить ИИ', 'ЖИ-ден сұрау', 'Ask AI')}</button></div>`}`;
};

S.scan = () => {
  const sc = st.scan || (st.scan = { on: false, items: [] });
  const tot = sc.items.reduce((t, x) => t + x.qty * SM.prod(x.pid).offers[0].price, 0); const mo = SM.dist('sm').minOrder;
  return `<div class="sc-cam m-fade">
    <div class="sc-top"><button class="m-back" onclick="Shop.scanStop();Shop.back()">${ic('chev-l', 20)}</button><b>${L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')}</b><button class="m-ibtn" onclick="SM.toast(L('Фонарик включён','Шам қосылды','Torch on'))" aria-label="${L('Фонарик', 'Шам', 'Torch')}">${ic('zap', 20)}</button></div>
    <div class="sc-view">${SM.photo('shelf') ? `<img src="${SM.photo('shelf')}" alt="">` : ''}<div class="sc-frame ${sc.on ? 'on' : ''}"><i></i><i></i><i></i><i></i><em></em></div>
      <div class="sc-hint">${sc.on ? L('Наведите на штрихкод — товар добавится сам', 'Штрихкодқа бағыттаңыз — тауар өзі қосылады', 'Point at a barcode and the item adds itself') : L('Как на кассе: сканируйте товары прямо с полки', 'Кассадағыдай: тауарды сөреден сканерлеңіз', 'Like at the till: scan items straight off the shelf')}</div>
      ${sc.last ? `<div class="sc-pop" key="${sc.last}">${ic('check-c', 16)}<span>${esc(SM.pname(sc.last))}</span><small>${SM.prod(sc.last).barcode}</small></div>` : ''}</div>
    <div class="sc-list"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="sm">${L('Отсканировано', 'Сканерленді', 'Scanned')} · ${sc.items.length}</b><span class="xs ${tot >= mo ? '' : 'mut'}" style="${tot >= mo ? 'color:var(--green);font-weight:700' : ''}">${tot >= mo ? L('минимальный заказ набран', 'ең аз тапсырыс жиналды', 'minimum reached') : L('до минимума', 'минимумға дейін', 'to minimum') + ' ' + SM.money(mo - tot)}</span></div>
      ${sc.items.length ? sc.items.map(x => { const p = SM.prod(x.pid); return `<div class="q-li"><span class="im">${SM.pimg(p)}</span><div class="t"><b>${esc(SM.pname(p))}</b><small>${p.barcode} · ${SM.money(p.offers[0].price)} / ${unitL(p)}</small><em>${SM.money(p.offers[0].price * x.qty)}</em></div><div class="qty lt"><button onclick="Shop.scanQ('${x.pid}',-1)">${ic('minus', 16)}</button><b>${x.qty}</b><button onclick="Shop.scanQ('${x.pid}',1)">${ic('plus', 16)}</button></div></div>`; }).join('') : `<p class="sm mut" style="text-align:center;padding:14px 0">${L('Отсканированные товары появятся здесь', 'Сканерленген тауарлар осында шығады', 'Scanned items will appear here')}</p>`}</div>
    <div class="sc-bar">${sc.on ? `<button class="m-btn btn-o" onclick="Shop.scanStop()">${ic('pause', 18)}${L('Пауза', 'Кідіріс', 'Pause')}</button>` : `<button class="m-btn btn-o" onclick="Shop.scanGo()">${ic('barcode', 18)}${sc.items.length ? L('Ещё', 'Тағы', 'More') : L('Сканировать', 'Сканерлеу', 'Scan')}</button>`}<button class="m-btn btn-p" ${sc.items.length ? '' : 'disabled'} onclick="Shop.scanAdd()">${ic('cart', 18)}${SM.money(tot)}</button></div></div>`;
};
S.product = p0 => {
  const p = SM.prod(p0.id || 'p01'); const b = SM.brand(p.brand); const best = SM.bestOffer(p); const cat = SM.D.cats.find(c => c.id === p.cat);
  const pr = promoFor(p.id); const sim = SM.D.products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 6);
  const bq = SM.cart.qty(p.id, best.dist); const off = best.old ? Math.round(100 - 100 * best.price / best.old) : 0;
  const lv = SM.level(); const bon = Math.round(best.price * lv.earn / 100); const mo = SM.dist('sm').minOrder;
  const row = (i, t, d) => `<div class="pd-row">${ic(i, 20)}<div><b>${t}</b><span>${d}</span></div></div>`;
  const spec = (k, v) => `<div class="pd-sp"><span>${k}</span><i></i><b>${v}</b></div>`;
  return `<div class="q-pd k7 m-fade">
  <div class="q-hero">${SM.pimg(p)}<button class="q-cb l" onclick="Shop.back()" aria-label="${L('Назад', 'Артқа', 'Back')}">${ic('chev-l', 20)}</button><button class="q-cb r ${st.fav[p.id] ? 'on' : ''}" onclick="Shop.fav('${p.id}')" aria-label="${L('В избранное', 'Таңдаулыға', 'Favourite')}">${ic('heart', 18)}</button>
    <div class="bd">${p.hit ? `<span class="q-tag">${L('Хит продаж', 'Хит', 'Bestseller')}</span>` : ''}${off ? `<span class="q-off">−${off}%</span>` : ''}${p.chill ? `<span class="q-tag c">${ic('snow', 11)}${L('Охлаждённый', 'Салқын', 'Chilled')}</span>` : ''}${p.horeca ? '<span class="q-tag v">HoReCa</span>' : ''}</div></div>
  <div class="pd-b">
    <h1>${esc(SM.pname(p))}</h1>
    <div class="pd-rt">${SM.stars(b.rating, 13)}<b>${b.rating}</b><span>${SM.num(b.reviews)} ${L('отзывов', 'пікір', 'reviews')}</span>${p.hit ? `<em>${ic('repeat', 12)}${L('Топ-5% по повторным заказам', 'Қайта тапсырыс бойынша топ-5%', 'Top 5% for reorders')}</em>` : ''}</div>
    <div class="pd-pr"><b>${SM.money(best.price)}</b><span>/ ${unitL(p)}</span>${best.old ? `<s>${SM.money(best.old)}</s>` : ''}</div>
    <div class="pd-pu">${SM.money(Math.round(best.price / p.per))} ${L('за шт.', 'данасы', 'per pc')} · ${esc(SM.tx(p.pack))}</div>
    <div class="pd-bon">${ic('coins', 16)}<span>+${SM.money(bon)} ${L('бонусами за каждую упаковку', 'әр қаптамаға бонуспен', 'in bonus per pack')}</span><small>${esc(SM.tx(lv.n))} · ${SM.pct(lv.earn)}</small></div>
  </div>
  ${pr ? `<div class="q-promo">${ic('gift', 20)}<div style="flex:1"><b>${esc(SM.tx(pr.t))}</b><span>${pr.target ? promoProgTxt(pr) : esc(SM.tx(pr.d))}</span></div></div>` : ''}
  <div class="pd-card">
    ${row('truck', L('Доставка завтра', 'Ертең жеткізу', 'Delivery tomorrow'), L('Закажите до 16:00 — привезём утром', '16:00-ге дейін тапсырыс беріңіз — таңертең жеткіземіз', 'Order by 16:00 — we deliver in the morning'))}
    ${row('cash', L('Оплата при получении', 'Алғанда төлеу', 'Pay on delivery'), L('Наличные, карта, Kaspi QR или перевод', 'Қолма-қол, карта, Kaspi QR немесе аударым', 'Cash, card, Kaspi QR or transfer'))}
    ${row('layers', L(`Мин. заказ — ${best.minQty} ${unitL(p)}`, `Ең аз тапсырыс — ${best.minQty} ${unitL(p)}`, `Min. order — ${best.minQty} ${unitL(p)}`), L(`Вся корзина — от ${SM.money(mo)}`, `Бүкіл себет — ${SM.money(mo)} бастап`, `Whole cart from ${SM.money(mo)}`))}
    ${row('warehouse', L('В наличии', 'Қоймада бар', 'In stock') + ` · <span data-stk="${p.id}">${SM.num(SM.stk(p.id))}</span> ${unitL(p)}`, L('Остаток обновляется каждые несколько секунд', 'Қалдық бірнеше секунд сайын жаңарады', 'Stock refreshes every few seconds'))}
  </div>
  <div class="pd-card"><h3>${L('Характеристики', 'Сипаттамалар', 'Specifications')}</h3>
    ${spec(L('Бренд', 'Бренд', 'Brand'), esc(b.name))}${spec(L('Категория', 'Санат', 'Category'), esc(SM.tx(cat)))}${spec(L('Упаковка', 'Қаптама', 'Pack'), esc(SM.tx(p.pack)))}${spec(L('Штук в упаковке', 'Қаптамадағы дана', 'Pieces per pack'), p.per)}${spec(L('Штрихкод', 'Штрихкод', 'Barcode'), p.barcode)}${p.chill ? spec(L('Хранение', 'Сақтау', 'Storage'), L('от +2 до +6 °C', '+2-ден +6 °C-ге дейін', '+2 to +6 °C')) : ''}
  </div>
  <div class="m-sec"><h3>${L('Похожие товары', 'Ұқсас тауарлар', 'Similar products')}</h3></div>
  <div class="m-hs q-hs" style="padding-bottom:16px">${sim.map(x => tile(x, 'sh-hs-t')).join('')}</div>
  <div class="q-bar"><div class="p"><b>${SM.money(best.price)}<span> / ${unitL(p)}</span></b><small>+${SM.money(bon)} ${L('бонусами', 'бонуспен', 'in bonus')}</small></div>${bq ? qtyCtl(p.id, best.dist, bq, 0, 1) : `<button class="m-btn btn-p" onclick="Shop.q('${p.id}','${best.dist}',${best.minQty})">${ic('cart', 18)}${L('В корзину', 'Себетке', 'Add to cart')}</button>`}</div></div>`;
};

S.distributor = p0 => {
  const d = SM.dist(p0.id || 'd1'); const prods = SM.D.products.filter(p => p.offers.some(o => o.dist === d.id)); const prs = SM.promosAll().filter(p => p.dist === d.id);
  return `<div class="m-hdr" style="background:${d.color};color:#fff"><button class="m-back" style="background:rgba(255,255,255,.18);color:#fff" onclick="Shop.back()">${ic('chev-l', 20)}</button><h2></h2><button class="m-ibtn" style="background:rgba(255,255,255,.18);color:#fff" onclick="Shop.tab('chat')">${ic('chat', 19)}</button></div>
  <div class="sh-dhero m-fade" style="--c:${d.color}"><div class="row">${SM.dlogo(d, 56)}<div><div style="font-size:20px;font-weight:800;letter-spacing:-.3px">${esc(SM.nm(d.name))}</div><div class="sm" style="opacity:.85">${esc(SM.nm(d.city))} · ${L('с нами с', 'бізбен', 'with us since')} ${SM.date(d.since, true)}</div></div></div>
    <div class="sh-stats"><div><b>★ ${d.rating}</b><span>${SM.num(d.reviews)} ${L('отзывов', 'пікір', 'reviews')}</span></div><div><b>${SM.moneyK(d.minOrder)}</b><span>${L('мин. заказ', 'ең аз тапсырыс', 'min order')}</span></div><div><b>${daysTxt(d.delivery)}</b><span>${L('доставка, до', 'жеткізу,', 'delivery, by')} ${d.cutoff}</span></div></div></div>
  <div class="m-sec"><h3>${L('Бренды', 'Брендтер', 'Brands')} · ${d.brands.length}</h3></div>
  <div class="m-hs">${d.brands.map(id => { const b = SM.brand(id); return `<div class="m-card" style="margin:0;flex:0 0 160px;text-align:center">${SM.blogo(b, 48)}<b style="display:block;margin-top:8px">${esc(b.name)}</b><div class="xs mut">★ ${b.rating} · ${b.reviews}</div><div class="xs" style="color:var(--green);font-weight:700;margin-top:2px">+${b.growth}% ${L('за месяц', 'айына', 'this month')}</div></div>`; }).join('')}</div>
  ${prs.length ? `<div class="m-sec"><h3>${L('Акции', 'Акциялар', 'Promotions')}</h3></div>${prs.map(pr => `<div class="m-card"><div class="row">${ic('gift', 20)}<b class="sm" style="flex:1">${esc(SM.tx(pr.t))}</b></div><div class="xs mut" style="margin-top:4px">${esc(SM.tx(pr.d))}</div></div>`).join('')}` : ''}
  <div class="m-sec"><h3>${L('Товары', 'Тауарлар', 'Products')} · ${prods.length}</h3></div>
  <div class="sh-grid">${prods.map(p => tile(p)).join('')}</div>`;
};

S.brands = () => {
  const list = SM.D.brands.slice().sort((a, b) => (b.rating * Math.log(b.reviews)) - (a.rating * Math.log(a.reviews)));
  return `${hdr(L('Рейтинг брендов', 'Брендтер рейтингі', 'Brand rating'), { right: `<button class="m-ibtn" onclick="Shop.sheet('rate')">${ic('star', 19)}</button>` })}
  <div class="m-card m-fade" style="margin-top:12px;background:var(--brand-050);box-shadow:none"><div class="xs" style="color:var(--brand-700)">${L('Рейтинг считается по отзывам магазинов, доставке вовремя, полноте отгрузки и росту заказов', 'Рейтинг дүкен пікірлері, уақытылы жеткізу, жөнелту толықтығы және тапсырыс өсімі бойынша есептеледі', 'Rating is based on shop reviews, on-time delivery, fill rate and order growth')}</div></div>
  <div class="m-card">${list.map((b, i) => `<div class="m-li"><b style="width:22px;color:${i < 3 ? 'var(--gold-600)' : 'var(--muted-2)'}">${i + 1}</b>${SM.blogo(b, 40)}<div style="flex:1;min-width:0"><b class="sm">${esc(b.name)}</b> ${i < 3 ? '<span class="badge plain b-gold" style="padding:2px 6px">TOP</span>' : ''}<div class="xs mut">${b.growth ? '+' + b.growth + '% ' + L('за месяц', 'айына', 'this month') : SM.num(b.reviews) + ' ' + L('отзывов', 'пікір', 'reviews')}</div></div><div style="text-align:right">${SM.stars(b.rating, 11)}<div class="xs mut">${b.rating} · ${b.reviews}</div></div></div>`).join('')}</div>
  <div class="m-pad"><button class="m-btn btn-s" onclick="Shop.sheet('rate')">${ic('star', 18)}${L('Оценить последнюю доставку', 'Соңғы жеткізуді бағалау', 'Rate your last delivery')}</button></div>`;
};

S.reorder = () => {
  const ro = SM.reorder(); ro.forEach(r => { if (st.ro[r.pid] == null) st.ro[r.pid] = r.need; });
  const on = ro.filter(r => !st.roOff[r.pid]); const tot = on.reduce((s, r) => s + st.ro[r.pid] * r.of.price, 0);
  return `${hdr(L('ИИ-дозаказ', 'ЖИ-тапсырыс', 'AI reorder'), { noBack: cur().p.fromTab !== false && st.stack.length === 1, right: `<span class="badge b-green">Webkassa</span>` })}
  <div class="m-fade"><div class="sh-ai" style="margin-top:12px"><div class="ttl">${ic('sparkle', 18)}${L('Заканчивается', 'Бітіп жатыр', 'Running low')}: ${ro.length} ${L('товаров', 'тауар', 'items')}</div>
    <div style="font-size:12.5px;opacity:.9;margin-top:6px;position:relative;z-index:1;line-height:1.45">${L('Остатки из кассы обновлены 15 минут назад. Считаю: продажи в день × (срок привоза + 2 дня запаса + 3 дня до следующего заказа) − остаток.', 'Кассадағы қалдық 15 минут бұрын жаңартылды. Есептеймін: күндік сатылым × (жеткізу мерзімі + 2 күн қор + келесі тапсырысқа дейін 3 күн) − қалдық.', 'Till stock refreshed 15 minutes ago. I calculate: daily sales × (lead time + 2 safety days + 3 days to the next order) − stock.')}</div></div>
  <div class="m-sec"><h3>${L('Рекомендации', 'Ұсыныстар', 'Suggestions')}</h3><button onclick="Shop.roAll()">${L('Выбрать все', 'Бәрін таңдау', 'Select all')}</button></div>
  ${ro.map(r => { const off = st.roOff[r.pid]; const pc = Math.min(100, 100 * r.daysLeft / 6); const lp = Math.min(100, 100 * r.lead / 6);
    return `<div class="sh-ro ${off ? 'off' : ''}"><div class="row" style="align-items:flex-start">${SM.pimg(r.p)}<div style="flex:1;min-width:0"><b class="sm" style="display:block;line-height:1.3">${esc(SM.pname(r.p))}</b>
      <div class="xs mut">${L('Остаток', 'Қалдық', 'Stock')} ${r.onHand} ${unitL(r.p)} · ${L('продаёте', 'сатасыз', 'you sell')} ${SM.num(r.perDay, r.perDay % 1 ? 1 : 0)}/${L('день', 'күн', 'day')}</div></div>
      <button class="tgl ${off ? '' : 'on'}" onclick="Shop.roT('${r.pid}')"></button></div>
      <div class="sh-days"><i style="width:${pc}%;background:${r.urgent ? 'var(--red)' : 'var(--amber)'}"></i><u style="left:${lp}%"></u></div>
      <div class="row xs" style="justify-content:space-between"><span style="color:${r.urgent ? 'var(--red)' : 'var(--amber)'};font-weight:700">${L('Закончится через', 'Бітеді', 'Runs out in')} ${dNum(r.daysLeft)} ${L('дн.', 'күннен кейін', 'days')}</span><span class="mut">${L('привоз', 'жеткізу', 'delivery')} ${daysTxt(r.lead)}</span></div>
      <div class="row" style="margin-top:10px;justify-content:space-between"><div class="row" style="gap:6px">${SM.dlogo(r.d, 24)}<span class="xs mut">${esc(SM.nm(r.d.name))}<br><b style="color:var(--ink)">${SM.money(r.of.price)}</b> / ${unitL(r.p)}</span></div>
      <div class="qty lt"><button onclick="Shop.roQ('${r.pid}',-1)">${ic('minus', 16)}</button><b>${st.ro[r.pid]}</b><button onclick="Shop.roQ('${r.pid}',1)">${ic('plus', 16)}</button></div></div></div>`; }).join('')}
  <div class="m-fab"><button class="m-btn btn-p" onclick="Shop.roAdd()" ${on.length ? '' : 'disabled'}>${ic('cart', 19)}${L('В корзину', 'Себетке', 'Add to cart')} · ${on.length} ${L('поз.', 'поз.', 'items')} · ${SM.money(tot)}</button></div></div>`;
};

/* ---------- ИИ-чат ---------- */
const greet = () => [{ from: 'ai', t: '09:00', html: L('Сәлем, Ерлан! Я помощник Sauda. Напишите или скажите голосом, что заказать — например «колу 30 блоков и молоко 20». Минимальный заказ — 280 000 ₸, привезём завтра.', 'Сәлем, Ерлан! Мен Sauda көмекшісімін. Не тапсырыс беретініңізді жазыңыз не айтыңыз — мысалы «кола 30 блок және сүт 20». Ең аз тапсырыс — 280 000 ₸, ертең жеткіземіз.', 'Hi Yerlan! I’m the Sauda assistant. Type or say what to order — e.g. “cola 30 cases and milk 20”. Minimum order is ₸280,000, delivered tomorrow.') }];
const KW = [[/zero|зеро/i, 'p03'], [/(кол|cola|кока).*1[,.]5|1[,.]5.*(кол|cola)/i, 'p02'], [/кол|cola|кока|coke/i, 'p01'], [/фант|fanta/i, 'p04'], [/bonaqua|бонакв/i, 'p05'], [/газ|sparkling/i, 'p07'], [/сок|шырын|juice/i, 'p08'], [/вод|\bсу\b|суы|water|elma|элма/i, 'p06'], [/кефир|айран|kefir/i, 'p10'], [/сметан|қаймақ|sour/i, 'p11'], [/морож|пломбир|ice/i, 'p12'], [/молок|сүт|milk/i, 'p09'], [/шоколад|рахат|chocolate/i, 'p13'], [/конфет|кәмпит|cand/i, 'p14'], [/чипс|lay|лейс|chips/i, 'p16'], [/пакетик|bags/i, 'p19'], [/чай|шай|tea|пиала/i, 'p18'], [/кофе|nescaf|coffee|нескаф/i, 'p20'], [/мук|\bұн|flour/i, 'p22'], [/масл|\bмай|oil/i, 'p24'], [/рис|күріш|rice/i, 'p25'], [/фри|fries/i, 'p26'], [/наггет|nugget/i, 'p27'], [/ariel|ариэл|порош/i, 'p28'], [/fairy|фейри|посуд/i, 'p30']];
const WN = { один: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, бір: 1, екі: 2, үш: 3, төрт: 4, бес: 5, алты: 6, он: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10 };
function parse(text) {
  const segs = text.replace(/1[,.]5/g, '1_5').replace(/0[,.]5/g, '0_5').split(/,|;|\sи\s|\sжәне\s|\sand\s|\+/i);
  const items = [];
  segs.forEach(sg => {
    const s = sg.replace(/1_5/g, '1,5').replace(/0_5/g, '');
    const k = KW.find(x => x[0].test(s)); if (!k) return;
    const nums = s.replace('1,5', '').match(/\d+/); let q = nums ? +nums[0] : null;
    if (!q) { const w = s.toLowerCase().split(/\s+/).find(x => WN[x]); q = w ? WN[w] : null; }
    const p = SM.prod(k[1]); const of = SM.bestOffer(p); q = q || Math.max(of.minQty, 2);
    const ex = items.find(i => i.pid === p.id); if (ex) ex.qty += q; else items.push({ pid: p.id, dist: of.dist, qty: Math.max(q, of.minQty) });
  });
  return items;
}
const propCard = (id, intro) => {
  const items = st.props[id]; const g = {}; items.forEach(i => (g[i.dist] = g[i.dist] || []).push(i));
  const tot = items.reduce((s, i) => s + i.qty * SM.offer(i.pid, i.dist).price, 0);
  return `${intro}<div class="sh-prop">${items.map(i => { const p = SM.prod(i.pid); const o = SM.offer(p, i.dist);
    return `<div class="it">${SM.pimg(p)}<div style="flex:1;min-width:0"><b>${esc(SM.pname(p))}</b><span class="xs mut">${i.qty} ${unitL(p)} × ${SM.money(o.price)} · ${esc(SM.nm(SM.dist(i.dist).name))}</span></div></div>`; }).join('')}
    <div class="tot"><span>${L('Итого', 'Барлығы', 'Total')}${Object.keys(g).length > 1 ? ` · ${Object.keys(g).length} ${L('заказа', 'тапсырыс', 'orders')}` : ''}</span><span>${SM.money(tot)}</span></div>
    ${st.props[id].done ? `<div class="xs" style="color:var(--green);font-weight:700">${ic('check', 13)} ${st.props[id].done}</div>` : `<div class="bt"><button style="background:var(--brand-050);color:var(--brand)" onclick="Shop.chatAdd('${id}')">${L('В корзину', 'Себетке', 'To cart')}</button><button style="background:var(--brand);color:#fff" onclick="Shop.chatOrder('${id}')">${L('Оформить сразу', 'Бірден рәсімдеу', 'Order now')}</button></div>`}</div>`;
};
function aiReply(text) {
  const t = text.toLowerCase();
  if (/заканч|бітіп|running|low|что нуж|не жет/.test(t)) {
    const ro = SM.reorder(); const id = 'r' + Date.now(); st.props[id] = ro.map(r => ({ pid: r.pid, dist: r.of.dist, qty: r.need }));
    return { prop: id, intro: (L('По кассе Webkassa заканчиваются эти товары. Предлагаю заказать:', 'Webkassa кассасы бойынша мына тауарлар бітіп жатыр. Тапсырыс беруді ұсынамын:', 'Per your Webkassa till these are running low. I suggest ordering:')), wide: true };
  }
  if (/повтор|қайтала|repeat|прошл|last/.test(t)) {
    const o = myOrders().find(x => x.status === 'delivered') || myOrders()[0]; const id = 'r' + Date.now(); st.props[id] = o.items.map(i => ({ pid: i.pid, dist: o.dist, qty: i.qty }));
    return { prop: id, intro: (L('Ваш прошлый заказ', 'Өткен тапсырысыңыз', 'Your last order') + ` ${o.id} ${L('от', '', 'of')} ${SM.date(o.date)}:`), wide: true };
  }
  if (/дешев|арзан|cheap|выгод|тиімді/.test(t)) {
    const k = KW.find(x => x[0].test(t)); const p = SM.prod(k ? k[1] : 'p01'); const offs = p.offers.slice().sort((a, b) => a.price - b.price);
    return { html: `<b>${esc(SM.pname(p))}</b> — ${L('цена производителя в Sauda', 'Sauda-дағы өндіруші бағасы', 'factory price at Sauda')}:<br>${offs.map((o, i) => `${i === 0 ? '✅' : '▫️'} ${esc(SM.nm(SM.dist(o.dist).name))} — <b>${SM.money(o.price)}</b>, ${L('доставка', 'жеткізу', 'delivery')} ${daysTxt(SM.dist(o.dist).delivery)}`).join('<br>')}${offs.length > 1 ? `<br>${L('Выгоднее на', 'Тиімдірек', 'Cheaper by')} ${SM.money(offs[1].price - offs[0].price)} ${L('за', 'үшін', 'per')} ${unitL(p)}.` : ''}` };
  }
  if (/долг|қарыз|debt|оплат|төле/.test(t)) {
    return { html: `${L('Ваши долги', 'Қарыздарыңыз', 'Your debts')}: <b>${SM.money(debtTotal())}</b><br>${debtsOpen().map(d => `• ${esc(SM.nm(SM.dist(d.dist).name))} — ${SM.money(d.amount)}, ${L('до', 'дейін', 'due')} ${SM.date(d.due)}${d.due < SM.TODAY ? ' ⚠️' : ''}`).join('<br>')}<br><button class="btn btn-p btn-xs" style="margin-top:6px" onclick="Shop.go('debts')">${L('Оплатить через Kaspi', 'Kaspi арқылы төлеу', 'Pay via Kaspi')}</button>` };
  }
  if (/акци|promo|скидк|жеңілд|бонус/.test(t)) {
    return { html: `${L('Активные акции', 'Белсенді акциялар', 'Active promotions')}:<br>${SM.promosAll().slice(0, 4).map(p => `${ic('gift', 13)} <b>${esc(SM.tx(p.t))}</b>${p.target ? ' — ' + promoProgTxt(p) : ''}`).join('<br>')}` };
  }
  const items = parse(text);
  if (items.length) { const id = 'r' + Date.now(); st.props[id] = items; return { prop: id, intro: (L('Собрал заказ по лучшим ценам:', 'Тапсырысты ең жақсы бағамен жинадым:', 'Built your order at the best prices:')), wide: true }; }
  return { html: L('Не совсем понял 🙂 Напишите, например: «колу 10, воду Elma 5 и молоко 4» или «что заканчивается?»', 'Толық түсінбедім 🙂 Мысалы жазыңыз: «кола 10, Elma суы 5 және сүт 4» немесе «не бітіп жатыр?»', 'Not sure I got that 🙂 Try: “cola 10, Elma water 5 and milk 4” or “what’s running low?”') };
}
S.chat = () => {
  if (!st.chat) st.chat = greet();
  const qr = [L('Что заканчивается?', 'Не бітіп жатыр?', 'What’s running low?'), L('Повтори прошлый заказ', 'Өткен тапсырысты қайтала', 'Repeat my last order'), L('Где дешевле кола?', 'Кола қайда арзан?', 'Where is cola cheaper?'), L('Мой долг', 'Менің қарызым', 'My debt'), L('Акции на воду', 'Суға акциялар', 'Water promotions')];
  return `<div class="sh-chat"><div class="m-hdr"><span class="dlogo" style="--c:var(--brand);width:40px;height:40px;border-radius:50%">${ic('sparkle', 20)}</span><div style="flex:1"><b>Sauda AI</b><div class="xs" style="color:var(--green)">${L('онлайн · отвечает за секунды', 'онлайн · секундта жауап береді', 'online · replies in seconds')}</div></div><button class="m-ibtn" onclick="Shop.go('photo')" aria-label="${L('Фото полки', 'Сөре фотосы', 'Shelf photo')}">${ic('camera', 19)}</button></div>
  <div class="sh-msgs" id="shMsgs">${st.chat.map(m => m.typing ? `<div class="sh-b ai"><span class="sh-typing"><i></i><i></i><i></i></span></div>` : `<div class="sh-b ${m.from === 'me' ? 'me' : 'ai'} ${m.wide ? 'wide' : ''}">${m.voice ? `<span class="xs mut">${ic('mic', 12)} ${L('голосовое', 'дауыстық', 'voice')} 0:03</span><br>` : ''}${m.prop ? propCard(m.prop, m.intro) : m.html}<span class="tm">${m.t}${m.from === 'me' ? ' ✓✓' : ''}</span></div>`).join('')}</div>
  <div class="sh-qr">${qr.map(q => `<button onclick="Shop.say(this.textContent)">${q}</button>`).join('')}</div>
  <div class="sh-cin">${st.rec ? `<div class="sh-rec"><span class="dot"></span>0:0${st.rec}<div class="sh-wave">${Array.from({ length: 22 }, (_, i) => `<i style="animation-delay:${(i * 37) % 600}ms"></i>`).join('')}</div></div><button class="r snd" style="background:var(--red)" onclick="Shop.recStop()">${ic('send', 18)}</button>`
    : `<button class="r cam" onclick="Shop.go('photo')">${ic('camera', 22)}</button><input id="shIn" placeholder="${L('Сообщение', 'Хабарлама', 'Message')}" onkeydown="if(event.key==='Enter')Shop.send()"><button class="r snd" onclick="Shop.micOrSend()">${ic('mic', 20)}</button>`}</div></div>`;
};

/* ---------- ИИ по фото ---------- */
const SHELF_RES = [{ pid: 'p01', qty: 12, why: { ru: 'пустая полка, 2 фейсинга', kk: 'бос сөре, 2 фейсинг', en: 'empty shelf, 2 facings' }, red: true }, { pid: 'p16', qty: 4, why: { ru: 'осталось 3 пачки', kk: '3 пакет қалды', en: '3 packs left' } }, { pid: 'p04', qty: 6, why: { ru: 'осталось 2 бутылки', kk: '2 бөтелке қалды', en: '2 bottles left' } }, { pid: 'p30', qty: 2, why: { ru: 'нет на полке', kk: 'сөреде жоқ', en: 'not on shelf' }, red: true }];
const INV = [['p01', 20, 4150], ['p06', 30, 1790], ['p09', 10, 6120], ['p13', 3, 11900], ['p18', 2, 27500]];
S.photo = () => {
  const ph = st.ph; const shelf = ph.mode === 'shelf';
  const src = SM.photo('shelf');
  const view = shelf ? (src ? `<img src="${src}" alt="">` : `<div class="sh-shelf">${[['#E31B23', '#E31B23', 'transparent', 'transparent', '#E31B23', '#FF8A00'], ['#F4C20D', '#F4C20D', '#0B8BB0', '#0B8BB0', '#0B8BB0', 'transparent'], ['#43A047', 'transparent', '#1F6FD1', '#1F6FD1', '#3BA3D9', '#3BA3D9']].map(r => `<div class="rowx">${r.map((c, i) => `<div class="bt1" style="background:${c};height:${60 + (i * 13) % 35}%;${c === 'transparent' ? 'border:1.5px dashed #a99;' : ''}"></div>`).join('')}</div>`).join('')}</div>`)
    : `<div class="sh-inv"><h5>${L('НАКЛАДНАЯ № 418', '№ 418 ЖҮКҚҰЖАТ', 'INVOICE No. 418')}</h5><div style="text-align:center;margin-bottom:8px">${SM.nm('ТОО «Оптовик-Алматы»')} · 12.12.2026</div><table style="width:100%">${INV.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(SM.pname(r[0]))}</td><td>${r[1]}</td><td style="text-align:right">${SM.num(r[2])}</td></tr>`).join('')}</table><div style="text-align:right;margin-top:8px;font-weight:bold">${L('Итого', 'Барлығы', 'Total')}: ${SM.num(INV.reduce((s, r) => s + r[1] * r[2], 0))}</div><div style="margin-top:14px">${L('Отпустил ______ Получил ______', 'Берді ______ Алды ______', 'Issued ______ Received ______')}</div></div>`;
  const boxes = ph.stage === 'view' ? '' : shelf
    ? [[8, 14, 40, 22, 'Coca-Cola 0,5 · 0', 1], [30, 46, 34, 20, "Lay's · 3", 0], [62, 8, 30, 22, 'Fanta · 2', 0], [70, 66, 28, 20, 'Fairy · 0', 1]].map((b, i) => `<div class="bx ${b[5] ? 'red' : ''}" style="top:${b[0]}%;left:${b[1]}%;width:${b[2]}%;height:${b[3]}%;animation-delay:${i * 250}ms"><span>${b[4]}</span></div>`).join('')
    : INV.map((r, i) => `<div class="bx" style="top:${24 + i * 6.3}%;left:12%;width:76%;height:5.5%;animation-delay:${i * 200}ms"></div>`).join('');
  let res = '';
  if (ph.stage === 'done') {
    if (shelf) res = `<div class="m-sec"><h3>${ic('sparkle', 16)} ${L('ИИ нашёл на полке', 'ЖИ сөреден тапты', 'AI found on the shelf')}</h3></div>${SHELF_RES.map(r => { const p = SM.prod(r.pid); const o = SM.bestOffer(p); return `<div class="sh-ro"><div class="row">${SM.pimg(p)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.pname(p))}</b><div class="xs" style="color:${r.red ? 'var(--red)' : 'var(--amber)'};font-weight:600">${esc(SM.tx(r.why))}</div><div class="xs mut">${L('заказать', 'тапсырыс', 'order')} ${r.qty} ${unitL(p)} · ${SM.money(o.price * r.qty)}</div></div></div></div>`; }).join('')}`;
    else { const ours = INV.reduce((s, r) => s + r[1] * SM.bestOffer(r[0]).price / SM.prod(r[0]).per * 0 + r[1] * SM.bestOffer(r[0]).price, 0); const theirs = INV.reduce((s, r) => s + r[1] * r[2], 0);
      res = `<div class="m-card" style="background:var(--green-bg);box-shadow:none;margin-top:14px"><div class="row"><span style="color:var(--green)">${ic('trend-down', 24)}</span><div><b>${L('Экономия', 'Үнемдеу', 'You save')} ${SM.money(theirs - ours)}</b><div class="xs mut">${L('по сравнению с накладной другого поставщика', 'басқа жеткізуші жүкқұжатымен салыстырғанда', 'versus the other supplier’s invoice')}</div></div></div></div>
      ${INV.map(r => { const p = SM.prod(r[0]); const o = SM.bestOffer(p); const diff = r[2] - o.price; return `<div class="sh-ro"><div class="row">${SM.pimg(p)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.pname(p))}</b><div class="xs mut">${r[1]} ${unitL(p)} · ${L('было', 'болды', 'was')} ${SM.money(r[2])} → <b style="color:var(--ink)">${SM.money(o.price)}</b></div><div class="xs mut">${esc(SM.nm(SM.dist(o.dist).name))}</div></div>${diff > 0 ? `<span class="badge plain b-green">−${SM.money(diff)}</span>` : ''}</div></div>`; }).join('')}`; }
  }
  return `${hdr(L('Заказ по фото', 'Фото бойынша тапсырыс', 'Order by photo'))}
  <div class="m-fade" style="padding-top:12px"><div class="sh-seg2"><button class="${shelf ? 'on' : ''}" onclick="Shop.phMode('shelf')">${L('Фото полки', 'Сөре фотосы', 'Shelf photo')}</button><button class="${!shelf ? 'on' : ''}" onclick="Shop.phMode('invoice')">${L('Фото накладной', 'Жүкқұжат фотосы', 'Invoice photo')}</button></div>
  <div class="sh-vf" style="${ph.stage === 'done' ? 'height:300px' : ''}">${view}<div class="frame"></div>${ph.stage === 'scan' ? '<div class="line"></div>' : ''}${boxes}</div>
  ${ph.stage === 'view' ? `<p class="sm mut" style="text-align:center;margin:12px 24px 0">${shelf ? L('Наведите камеру на полку — ИИ найдёт пустые места и закончившиеся товары', 'Камераны сөреге бағыттаңыз — ЖИ бос орындар мен біткен тауарларды табады', 'Point at the shelf — AI will find gaps and sold-out items') : L('Сфотографируйте накладную любого поставщика — ИИ перенесёт позиции в заказ', 'Кез келген жеткізушінің жүкқұжатын түсіріңіз — ЖИ позицияларды тапсырысқа көшіреді', 'Snap any supplier’s invoice — AI moves the lines into an order')}</p><button class="sh-shut" onclick="Shop.shoot()">${ic('camera', 28)}</button>`
    : ph.stage === 'scan' ? `<p class="sm b7" style="text-align:center;margin-top:14px;color:var(--brand)"><span class="sh-spin"></span> ${L('ИИ распознаёт товары…', 'ЖИ тауарларды танып жатыр…', 'AI is recognising products…')}</p>`
    : `${res}<div class="m-fab"><button class="m-btn btn-p" onclick="Shop.phAdd()">${ic('cart', 19)}${L('Добавить в корзину', 'Себетке қосу', 'Add to cart')}</button><button class="m-btn" style="height:40px;color:var(--muted);font-size:13px" onclick="Shop.phMode('${ph.mode}')">${L('Переснять', 'Қайта түсіру', 'Retake')}</button></div>`}</div>`;
};

/* ---------- Корзина ---------- */
const limitLeft = () => SM.limitLeft('s1');
const bonusFor = g => 0;   // бонусы магазина теперь — кешбек Sauda Club (см. cbPlan)
const PAYHINT = (k, d) => k === 'factor' ? L('Банк-партнёр оплатит заказ после доставки, вы вернёте сумму через', 'Серіктес банк жеткізуден кейін тапсырысты төлейді, сіз соманы қайтарасыз:', 'The partner bank pays on delivery; you repay in') + ' ' + (st.fTerm[d] || 30) + ' ' + L('дн. · комиссия', 'күн · комиссия', 'days · fee') + ' ' + SM.pct(SM.FACT.fee * (st.fTerm[d] || 30) / 30)
  : k === 'kaspi' ? L('Счёт придёт в приложение Kaspi — оплатите сейчас или до приезда курьера. Можно списать бонусы.', 'Шот Kaspi қосымшасына келеді — қазір немесе курьер келгенше төлеңіз. Бонустарды жұмсауға болады.', 'The invoice arrives in the Kaspi app — pay now or before the courier comes. Bonuses can be used.')
  : k === 'now' ? L('Наличными курьеру при получении', 'Алғанда курьерге қолма-қол', 'Cash to the courier on delivery')
  : k === 'card' ? L('У курьера POS-терминал — оплата картой при получении', 'Курьерде POS-терминал бар — алғанда картамен төлеу', 'The courier has a card terminal — pay by card on delivery')
  : k === 'qr' ? L('Курьер покажет Kaspi QR — отсканируйте при получении', 'Курьер Kaspi QR көрсетеді — алғанда сканерлеңіз', 'The courier shows a Kaspi QR — scan it on delivery')
  : L('Счёт на оплату придёт после доставки — оплатить в течение 3 дней', 'Төлем шоты жеткізуден кейін келеді — 3 күн ішінде төлеу', 'An invoice comes after delivery — pay within 3 days');
/* кешбек в корзине: только для заказов с оплатой Kaspi, до 20% каждого */
const cbPlan = groups => { let rem = st.useCb ? SM.cbBal() : 0; const m = {};
  groups.forEach(g => { if ((st.pay[g.dist] || 'now') !== 'kaspi' || rem <= 0) return; const v = Math.min(rem, Math.floor((g.total - bonusFor(g)) * SM.CB.cap / 100)); if (v > 0) { m[g.dist] = v; rem -= v; } });
  return m; };
const stepper = n => `<div class="sh-stp">${[L('Товары', 'Тауарлар', 'Items'), L('Оплата', 'Төлем', 'Payment'), L('Готово', 'Дайын', 'Done')].map((t, i) => `${i ? `<em class="${i < n ? 'on' : ''}"></em>` : ''}<span class="${i + 1 < n ? 'dn' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? ic('check', 11, 3) : i + 1}</i>${t}</span>`).join('')}</div>`;
const PAYS = d => ['now', 'card', 'qr', 'transfer', 'kaspi', 'factor'];
S.cart = () => {
  const groups = SM.cart.byDist();
  if (!groups.length) return `${hdr(L('Корзина', 'Себет', 'Cart'), { noBack: true })}<div class="empty q-empty"><span class="ei">${ic('cart', 34)}</span><div class="b7" style="color:var(--ink);font-size:17px;margin-top:10px">${L('Корзина пуста', 'Себет бос', 'Your cart is empty')}</div><p class="sm" style="margin:6px 30px 18px">${L('Добавьте товары из каталога или попросите ИИ собрать заказ', 'Каталогтан тауар қосыңыз немесе ЖИ-ден тапсырыс жинауды сұраңыз', 'Add from the catalogue or ask AI to build an order')}</p><div class="row" style="justify-content:center"><button class="btn btn-g" onclick="Shop.tab('catalog')">${L('В каталог', 'Каталогқа', 'Catalogue')}</button><button class="btn btn-p" onclick="Shop.tab('reorder')">${ic('sparkle', 16)}${L('ИИ-дозаказ', 'ЖИ-тапсырыс', 'AI reorder')}</button></div></div>`;
  let grand = 0, bonusUse = 0; const cbp = cbPlan(groups); const lv = SM.level(); const anyKaspi = groups.some(g => (st.pay[g.dist] || 'now') === 'kaspi');
  const html = groups.map(g => {
    const d = SM.dist(g.dist); const pay = st.pay[g.dist] || 'now'; const bon = bonusFor(g); const cbu = cbp[g.dist] || 0;
    grand += g.total - bon - cbu; bonusUse += bon;
    const pr = SM.promosAll().find(p => p.dist === g.dist && p.type === 'nplus1'); let hint = '';
    if (pr) { const q = g.items.filter(i => pr.pids.includes(i.pid)).reduce((s, i) => s + i.qty, 0); const v = SM.promoProgress(pr) + q; const r = v % pr.target; hint = `<div class="q-hint">${ic('gift', 14)}<span>${Math.floor(v / pr.target) > Math.floor(SM.promoProgress(pr) / pr.target) ? L('Бесплатный блок приедет с этим заказом!', 'Тегін блок осы тапсырыспен келеді!', 'A free case ships with this order!') : `${L('Ещё', 'Тағы', 'Add')} ${pr.target - r} ${SM.unit(pr.unit)} — ${esc(SM.tx(pr.t)).toLowerCase()}`}</span></div>`; }
    const lack = d.minOrder - g.total;
    return `<div class="q-grp"><div class="gh"><span class="gi">${ic('truck', 20)}</span><div class="t"><b>${L('Доставка', 'Жеткізу', 'Delivery')} ${daysTxt(d.delivery)}</b><small>${d.window} · ${L('со склада Sauda', 'Sauda қоймасынан', 'from the Sauda warehouse')}</small></div><b class="sum">${SM.money(g.total)}</b></div>
      ${lack > 0 ? `<div class="q-min"><span>${L('Добавьте ещё', 'Тағы қосыңыз', 'Add')} <b>${SM.money(lack)}</b> — ${L('минимальный заказ', 'ең аз тапсырыс', 'minimum order')} ${SM.moneyK(d.minOrder)}</span>${SM.bar(100 * g.total / d.minOrder, 'var(--amber)')}</div>` : `<div class="q-min ok">${ic('check-c', 15)}<span>${L('Минимальный заказ набран', 'Ең аз тапсырыс жиналды', 'Minimum order reached')}</span></div>`}
      ${g.items.map(i => { const p = SM.prod(i.pid); const o = SM.offer(p, g.dist); return `<div class="q-li"><button class="im" onclick="Shop.go('product',{id:'${p.id}'})">${SM.pimg(p)}</button><div class="t"><b>${esc(SM.pname(p))}</b><small>${SM.money(o.price)} / ${unitL(p)}</small><em>${SM.money(o.price * i.qty)}</em></div>${qtyCtl(p.id, g.dist, i.qty, 1)}</div>`; }).join('')}
      ${hint}
      <div class="q-lbl">${L('Оплата', 'Төлем', 'Payment')}</div><div class="sh-pay">${PAYS(g.dist).map(k => `<button class="${pay === k ? 'on' : ''}" onclick="Shop.pay('${g.dist}','${k}')"><span class="t">${SM.tx(SM.D.pays[k])}</span>${k === 'kaspi' ? '<span class="kp">Kaspi</span>' : ic({ now: 'cash', card: 'card', qr: 'qr', transfer: 'file', factor: 'bank' }[k], 17)}</button>`).join('')}</div>${pay === 'factor' ? `<div class="fk-terms">${SM.FACT.terms.map(t => `<button class="${(st.fTerm[g.dist] || 30) === t ? 'on' : ''}" onclick="Shop.fTerm('${g.dist}',${t})">${t} ${L('дней', 'күн', 'days')}</button>`).join('')}</div>` : ''}<div class="xs mut" style="margin-top:7px">${ic('info', 12)} ${PAYHINT(pay, g.dist)}</div>
      ${bon ? `<div class="row xs" style="margin-top:8px;color:var(--green);font-weight:600">${ic('coins', 14)} ${L('Списываем бонусы', 'Бонустарды жұмсаймыз', 'Using bonuses')}: −${SM.money(bon)}</div>` : ''}
      ${cbu ? `<div class="row xs" style="margin-top:6px;color:var(--green);font-weight:600">${ic('wallet', 14)} ${L('Оплата кешбеком', 'Кешбэкпен төлем', 'Paid with cashback')}: −${SM.money(cbu)}</div>` : ''}
      <div class="sh-cb">${ic('coins', 14)}<span>${L('Кешбек', 'Кешбэк', 'Cashback')} +${SM.money(Math.round((g.total - bon) * lv.earn / 100))} ${L('после доставки', 'жеткізуден кейін', 'after delivery')} · ${SM.lvlName(lv)} ${SM.pct(lv.earn)}</span></div></div>`;
  }).join('');
  return `${hdr(L('Корзина', 'Себет', 'Cart'), { noBack: true, right: `<button class="m-ibtn" onclick="SM.cart.clear()" aria-label="${L('Очистить', 'Тазалау', 'Clear')}">${ic('trash', 18)}</button>` })}
  <div class="m-fade q-cart">${stepper(2)}
  ${html}
  <div class="m-card"><div class="row"><span style="flex:1"><b class="sm">${L('Оплатить часть кешбеком', 'Бір бөлігін кешбэкпен төлеу', 'Pay part with cashback')}</b><div class="xs mut">${anyKaspi ? `${L('доступно', 'қолжетімді', 'available')} ${SM.money(SM.cbBal())} · ${L('до 20% при удалённой оплате Kaspi', 'Kaspi қашықтан төлегенде 20%-ға дейін', 'up to 20% with Kaspi remote payment')}` : L('выберите удалённую оплату Kaspi, чтобы списать бонусы', 'бонусты жұмсау үшін Kaspi қашықтан төлеуін таңдаңыз', 'choose Kaspi remote payment to use bonuses')}</div></span><button class="tgl ${st.useCb && anyKaspi ? 'on' : ''}" ${anyKaspi ? '' : 'disabled style="opacity:.45"'} onclick="Shop.cbT()" aria-label="${L('Кешбек', 'Кешбэк', 'Cashback')}"></button></div></div>
  <div class="m-card"><div class="sh-kv"><span>${L('Минимальный заказ', 'Ең аз тапсырыс', 'Minimum order')}</span><b>${SM.money(SM.dist('sm').minOrder)} ≈ $${Math.round(SM.dist('sm').minOrder / SM.D.KZT_USD)}</b></div>
    <div class="sh-kv"><span>${L('Доставка', 'Жеткізу', 'Delivery')}</span><b>${L('завтра, 9:00–13:00', 'ертең, 9:00–13:00', 'tomorrow, 9:00–13:00')}</b></div>
    <div class="sh-kv"><span>${L('Адрес', 'Мекенжай', 'Address')}</span><b>${esc(SM.D.me.points.find(x => x.id === st.point).addr)}</b></div></div>
  <div class="q-bar"><button class="q-go" onclick="Shop.checkout()"><span class="n">${SM.cart.count()}</span><span class="t">${L('Оформить заказ', 'Рәсімдеу', 'Place order')}</span><b>${SM.money(grand)}</b></button></div></div>`;
};

S.success = () => {
  const made = (st.lastMade.length ? st.lastMade : myOrders().slice(0, 1).map(o => o.id)).map(SM.order).filter(Boolean);
  const prs = {}; made.forEach(o => Object.keys(o.promo || {}).forEach(k => { prs[k] = 1; }));
  return `<div class="m-fade" style="padding-bottom:20px"><div class="q-ok"><div class="c">${ic('check', 40, 3)}</div>
  <h2>${L('Заказ оформлен!', 'Тапсырыс рәсімделді!', 'Order placed!')}</h2>
  <p>${L('Товар забронирован у производителя — привезём завтра', 'Тауар өндірушіде брондалды — ертең жеткіземіз', 'Stock is reserved at the producer — delivered tomorrow')}</p></div>
  ${made.map(o => { const d = SM.dist(o.dist); const ok = SM.stepIx(o.status) >= 1; const gifts = o.items.filter(i => i.gift);
    return `<button class="m-card" style="display:block;width:calc(100% - 32px);text-align:left" onclick="Shop.openOrder('${o.id}')"><div class="row" style="margin-bottom:12px">${SM.dlogo(d, 34)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(d.name))}</b><div class="xs mut">${o.id} · ${SM.money(o.total)}${o.bonus ? ` · −${SM.money(o.bonus)} ${L('бонусами', 'бонуспен', 'in bonuses')}` : ''}</div></div>${SM.badge(o.status)}</div>
    <div class="sh-tl"><div class="s done"><i>${ic('check', 10, 3)}</i><b>${L('Отправлен', 'Жіберілді', 'Sent')}</b><span>${o.time} · ${SM.tx(SM.D.pays[o.pay])}</span></div>
    <div class="s ${o.erpNo ? 'done' : 'cur'}"><i>${o.erpNo ? ic('check', 10, 3) : ''}</i><b>${o.erpNo ? L('Создан в 1С Sauda', 'Sauda 1С-інде жасалды', 'Created in Sauda 1C') : `<span class="sh-spin"></span> ${L('Передаём в 1С…', '1С-ке беріп жатырмыз…', 'Sending to 1C…')}`}</b><span>${o.erpNo ? L('Документ', 'Құжат', 'Document') + ' ' + o.erpNo : esc(d.erp)}</span></div>
    <div class="s ${ok ? 'done' : o.erpNo ? 'cur' : ''}"><i>${ok ? ic('check', 10, 3) : ''}</i><b>${ok ? L('Товар забронирован у производителя', 'Тауар өндірушіде брондалды', 'Stock reserved at the producer') : L('Бронируем у производителя', 'Өндірушіде брондаймыз', 'Reserving at the producer')}</b><span>${ok ? SM.hist(o.id).erp || '' : L('обычно до 15 минут', 'әдетте 15 минутқа дейін', 'usually within 15 minutes')}</span></div>
    <div class="s"><i></i><b>${L('Доставка', 'Жеткізу', 'Delivery')} ${daysTxt(d.delivery)}, 9:00–13:00</b><span>${esc(SM.payState(o).t)}</span></div></div>
    ${gifts.length ? `<div class="xs" style="background:var(--gold-bg);color:#7A5A00;padding:7px 10px;border-radius:10px;font-weight:600">${ic('gift', 13)} ${L('Подарок по акции едет в этом заказе', 'Акция сыйлығы осы тапсырыспен келеді', 'A promo gift ships with this order')}: ${gifts.map(i => i.qty + ' × ' + esc(SM.pname(i.pid))).join(', ')}</div>` : ''}</button>`; }).join('')}
  ${Object.keys(prs).length ? `<div class="m-card" style="background:var(--gold-bg);box-shadow:none"><div class="row" style="align-items:flex-start">${ic('gift', 22)}<div class="sm"><b>${L('Прогресс акций обновлён', 'Акция прогресі жаңартылды', 'Promo progress updated')}</b>${Object.keys(prs).map(k => { const pr = SM.promosAll().find(x => x.id === k); return pr ? `<div class="xs" style="color:#7A5A00;margin-top:3px">${esc(SM.tx(pr.t))}: ${promoProgTxt(pr)}</div>` : ''; }).join('')}</div></div></div>` : ''}
  ${made.length ? `<div class="sh-cb" style="margin:0 16px 4px;padding:10px 12px" onclick="Shop.go('loyalty')">${ic('coins', 16)}<span style="flex:1">${L('Кешбек', 'Кешбэк', 'Cashback')} +${SM.money(made.reduce((t, o) => t + SM.cbEarnOf(o), 0))} ${L('придёт после доставки', 'жеткізуден кейін түседі', 'arrives after delivery')}${made.some(o => o.cb) ? ' · ' + L('списано', 'жұмсалды', 'used') + ' ' + SM.money(made.reduce((t, o) => t + (o.cb || 0), 0)) : ''}</span>${ic('chev-r', 16)}</div>` : ''}
  <div class="m-pad"><button class="m-btn btn-p" onclick="Shop.openOrder('${made[0] ? made[0].id : ''}')">${L('Следить за заказом', 'Тапсырысты бақылау', 'Track the order')}</button><button class="m-btn btn-o" style="margin-top:10px" onclick="Shop.tab('catalog')">${L('Продолжить покупки', 'Сатып алуды жалғастыру', 'Continue shopping')}</button><button class="m-btn" style="color:var(--brand);height:44px" onclick="SM.goApp('admin')">${L('Открыть админку Sauda', 'Sauda әкімшілігін ашу', 'Open the Sauda admin')} →</button></div></div>`;
};

S.orders = () => {
  const all = myOrders(); const act = all.filter(o => !['delivered', 'cancelled'].includes(o.status)); const list = st.ordTab === 'active' ? act : all.filter(o => ['delivered', 'cancelled'].includes(o.status));
  return `${hdr(L('Мои заказы', 'Тапсырыстарым', 'My orders'), { noBack: st.stack.length === 1 })}
  <div class="sh-seg2" style="margin-top:12px"><button class="${st.ordTab === 'active' ? 'on' : ''}" onclick="Shop.ordTab('active')">${L('Активные', 'Белсенді', 'Active')} · ${act.length}</button><button class="${st.ordTab !== 'active' ? 'on' : ''}" onclick="Shop.ordTab('done')">${L('Завершённые', 'Аяқталған', 'Completed')}</button></div>
  <div class="m-fade">${list.length ? list.map(o => { const d = SM.dist(o.dist); return `<button class="m-card" style="display:block;width:calc(100% - 32px);text-align:left" onclick="Shop.go('order',{id:'${o.id}'})"><div class="row">${SM.dlogo(d, 38)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(d.name))}</b><div class="xs mut">${o.id} · ${SM.date(o.date)} ${o.time}</div></div>${SM.badge(o.status)}</div>
    <div class="row" style="margin-top:10px;justify-content:space-between"><div class="row" style="gap:-6px">${o.items.slice(0, 4).map(i => `<div style="width:34px;height:34px;margin-right:-6px;border-radius:10px;border:2px solid #fff;overflow:hidden">${SM.pimg(i.pid, '', 'width:30px;height:30px')}</div>`).join('')}<span class="xs mut" style="margin-left:12px">${o.items.length} ${L('поз.', 'поз.', 'items')}</span></div><div style="text-align:right"><b>${SM.money(o.total)}</b><div>${srcChip(o.src)}</div></div></div></button>`; }).join('') : `<div class="empty">${ic('box', 40)}<div>${L('Здесь пока пусто', 'Әзірге бос', 'Nothing here yet')}</div></div>`}</div>`;
};

const STEPS = SM.FLOW;
const mapSvg = t => {
  const P = [[24, 98], [70, 98], [70, 40], [190, 40], [190, 98], [266, 98]]; let L0 = 0; const seg = P.slice(1).map((q, i) => { const l = Math.abs(q[0] - P[i][0]) + Math.abs(q[1] - P[i][1]); L0 += l; return l; });
  let r = t * L0, x = P[0][0], y = P[0][1]; for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) { const k = r / seg[i]; x = P[i][0] + (P[i + 1][0] - P[i][0]) * k; y = P[i][1] + (P[i + 1][1] - P[i][1]) * k; break; } r -= seg[i]; x = P[i + 1][0]; y = P[i + 1][1]; }
  const d = 'M' + P.map(q => q.join(' ')).join(' L');
  return `<svg class="sh-map" viewBox="0 0 320 132" role="img" aria-label="${L('Карта доставки', 'Жеткізу картасы', 'Delivery map')}"><rect width="320" height="132" rx="14" fill="#E8EEFA"/>
  <g fill="#F5F8FE">${[[8, 8, 50, 22], [84, 8, 94, 22], [204, 8, 108, 22], [8, 54, 50, 32], [84, 54, 94, 32], [270, 54, 42, 32], [8, 112, 50, 14], [84, 112, 94, 14], [204, 112, 108, 14]].map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="5"/>`).join('')}</g>
  <rect x="204" y="54" width="54" height="32" rx="6" fill="#D9F2E3"/><g stroke="#fff" stroke-width="10" stroke-linecap="round"><path d="M0 40H320M0 98H320M70 0V132M190 0V132M264 0V132"/></g>
  <path d="${d}" fill="none" stroke="#A9C2F7" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" pathLength="100" fill="none" stroke="#1D5BE8" stroke-width="4" stroke-dasharray="${(t * 100).toFixed(1)} 200" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="24" cy="98" r="6" fill="#fff" stroke="#1D5BE8" stroke-width="3"/>
  <g transform="translate(266 98)"><path d="M0 0c-9-10-13-16-13-22a13 13 0 0 1 26 0c0 6-4 12-13 22z" fill="#1D5BE8"/><circle cy="-22" r="5" fill="#fff"/></g>
  <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="14" fill="#fff" opacity=".9"/><circle r="11.5" fill="#1D5BE8"/><g transform="translate(-8 -8)" style="color:#fff">${ic('truck', 16, 2)}</g></g></svg>`;
};
const TT = ['09:12', '09:13', '11:40', '14:05', '16:30'];
S.order = p0 => {
  const o = SM.order(p0.id) || myOrders()[0]; const d = SM.dist(o.dist); const si = STEPS.indexOf(o.status); const h = SM.hist(o.id);
  const ds = SM.disputeOf(o.id); const ps = SM.payState(o); const rated = SM.S.rates[o.id];
  const lbl = i => i === 0 ? L('Оформлен', 'Рәсімделді', 'Placed') : SM.status(STEPS[i]);
  const sub = i => { if (i > si) return i === 4 ? L('Ожидается', 'Күтілуде', 'Expected') + ' ' + SM.date(SM.addDays(o.date, d.delivery)) : '—';
    const t = h[STEPS[i]] || (o.fresh === undefined ? TT[i] : '');
    if (i === 0) return t + (o.erpNo ? ' · 1С ' + o.erpNo : '');
    if (i === 3) return t + ' · ' + L('курьер Асхат, Hyundai Porter, 777 ABC 02', 'курьер Асхат, Hyundai Porter, 777 ABC 02', 'courier Askhat, Hyundai Porter, 777 ABC 02');
    return t; };
  const pc = { green: ['var(--green-bg)', 'var(--green)'], amber: ['var(--amber-bg)', '#8A5A00'], red: ['var(--red-bg)', 'var(--red)'], brand: ['var(--brand-050)', 'var(--brand-700)'], gray: ['var(--bg)', 'var(--muted)'] }[ps.c];
  const pay = o.total - (o.bonus || 0) - (o.cb || 0); const cbE = o.cbEarn != null ? o.cbEarn : SM.cbEarnOf(o);
  const sic = ['check-c', 'layers', 'box', 'truck', 'home'];
  const eta = o.status === 'shipping' ? L('Сегодня, через ~40 минут', 'Бүгін, ~40 минуттан кейін', 'Today, in ~40 minutes') : o.status === 'delivered' ? SM.date(h.delivered ? o.date : SM.addDays(o.date, d.delivery), true) + (h.delivered ? ' · ' + h.delivered : '') : SM.date(SM.addDays(o.date, d.delivery), true) + ' · 9:00–13:00';
  return `${hdr(o.id)}<div class="m-fade" style="padding-top:12px">
  ${o.status === 'cancelled' ? `<div class="m-card"><div class="row">${SM.dlogo(d, 40)}<div style="flex:1"><b class="sm">${esc(SM.nm(d.name))}</b><div class="xs mut">${SM.date(o.date, true)} · ${o.time} · ${srcChip(o.src)}</div></div>${SM.badge(o.status)}</div></div>` : `<div class="q-trk"><div class="row">${SM.dlogo(d, 36)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(d.name))}</b><div class="xs mut">${SM.date(o.date, true)} · ${o.time} · ${srcChip(o.src)}</div></div>${SM.badge(o.status)}</div>
    <div class="eta"><small>${o.status === 'delivered' ? L('Доставлен', 'Жеткізілді', 'Delivered') : L('Ожидаемая доставка', 'Күтілетін жеткізу', 'Estimated delivery')}</small><b>${eta}</b></div>
    <div class="q-steps">${STEPS.map((s2, i) => `${i ? `<em class="${i <= si ? 'on' : ''}"></em>` : ''}<i class="${i < si || o.status === 'delivered' ? 'on' : i === si ? 'cur' : ''}" title="${lbl(i)}">${ic(sic[i], 17)}</i>`).join('')}</div>
    <div class="now"><b>${lbl(Math.max(0, si))}</b> · ${sub(Math.max(0, si))}</div></div>`}
  ${['erp', 'picking', 'shipping'].includes(o.status) ? `<div class="m-card q-mapc">${mapSvg(o.status === 'shipping' ? .72 : o.status === 'picking' ? .3 : .1)}<div class="row" style="margin-top:12px"><i class="ib">${ic('map', 18)}</i><div style="flex:1;min-width:0"><div class="xs mut">${L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')}</div><b class="sm">${esc(SM.D.me.points.find(x => x.id === st.point).addr)}</b></div></div></div>` : ''}
  ${o.status === 'cancelled' ? '' : `<div class="m-sec"><h3>${L('История заказа', 'Тапсырыс тарихы', 'Order history')}</h3></div><div class="m-card"><div class="sh-tl">${STEPS.map((s2, i) => `<div class="s ${i < si || o.status === 'delivered' ? 'done' : i === si ? 'cur done' : ''}"><i>${i <= si ? ic('check', 10, 3) : ''}</i><b>${lbl(i)}</b><span>${sub(i)}</span></div>`).join('')}</div></div>`}
  ${o.status === 'shipping' ? `<div class="m-card" style="background:var(--cyan-bg);box-shadow:none"><div class="row">${ic('truck', 22)}<div style="flex:1"><b class="sm">${L('Приедет через ~40 минут', '~40 минуттан кейін келеді', 'Arriving in ~40 minutes')}</b><div class="xs mut">${L('Проверьте товар и подтвердите получение', 'Тауарды тексеріп, алғаныңызды растаңыз', 'Check the goods and confirm receipt')}</div></div><button class="m-ibtn" style="background:#fff" aria-label="${L('Позвонить курьеру', 'Курьерге қоңырау', 'Call courier')}" onclick="SM.toast(L('Звоним курьеру…','Курьерге қоңырау шалып жатырмыз…','Calling the courier…'))">${ic('phone', 18)}</button></div></div>` : ''}
  ${ds ? `<div class="sh-claim" style="background:${ds.status === 'open' ? 'var(--red-bg)' : ds.status === 'arbitration' ? 'var(--violet-bg)' : 'var(--green-bg)'}"><div class="row" style="gap:8px">${ic(SM.DISPUTE[ds.type].ic, 18)}<b>${L('Претензия', 'Шағым', 'Claim')} ${ds.id} · ${SM.tx(SM.DISPUTE[ds.type].t)}</b></div><div style="margin-top:4px">${ds.type === 'late' ? '' : esc(SM.pname(ds.pid)) + ' · ' + SM.money(ds.amount) + ' · '}<b>${SM.disputeRes(ds)}</b></div></div>` : ''}
  <div class="m-sec"><h3>${L('Состав', 'Құрамы', 'Items')} · ${o.items.length}</h3></div>
  <div class="m-card">${o.items.map(i => { const p = SM.prod(i.pid); return `<div class="m-li">${SM.pimg(p, '', 'width:44px;height:44px;border-radius:10px;flex:0 0 auto')}<div style="flex:1;min-width:0"><div class="sm b6">${esc(SM.pname(p))}</div><div class="xs mut">${i.qty} × ${i.gift ? `<span class="sh-gift-l">${L('подарок по акции', 'акция сыйлығы', 'promo gift')}</span>` : SM.money(i.price)}</div></div><b class="sm">${i.gift ? '0 ₸' : SM.money(i.qty * i.price)}</b></div>`; }).join('')}
    ${o.bonus ? `<div class="sh-kv"><span>${L('Оплачено бонусами', 'Бонуспен төленді', 'Paid with bonuses')}</span><b style="color:var(--green)">−${SM.money(o.bonus)}</b></div>` : ''}
    ${o.cb ? `<div class="sh-kv"><span>${L('Оплачено кешбеком', 'Кешбэкпен төленді', 'Paid with cashback')}</span><b style="color:var(--green)">−${SM.money(o.cb)}</b></div>` : ''}
    <div class="sh-kv"><span>${L('К оплате', 'Төлеуге', 'To pay')}</span><b style="font-size:16px">${SM.money(pay)}</b></div>
    ${o.status === 'cancelled' || !cbE ? '' : `<div class="sh-cb" onclick="Shop.go('loyalty')">${ic('coins', 14)}<span style="flex:1">${o.status === 'delivered' && o.cbEarn != null ? L('Кешбек начислен', 'Кешбэк есептелді', 'Cashback credited') : L('Кешбек после доставки', 'Жеткізуден кейін кешбэк', 'Cashback after delivery')}</span><b>+${SM.money(cbE)}</b></div>`}
    <div class="sh-paybox" style="background:${pc[0]};color:${pc[1]}">${ic(ps.k === 'paid' ? 'check-c' : ps.k === 'debt' ? 'clock' : 'wallet', 18)}<span style="flex:1">${ps.t}</span>${ps.k === 'debt' ? `<button class="btn btn-sm" style="background:#1D5BE8;color:#fff" onclick="Shop.sheet('pay','${ps.dbt.id}')">Kaspi</button>` : ps.k === 'factor' ? `<button class="btn btn-sm" style="background:#1D5BE8;color:#fff" onclick="Shop.go('factoring')">${L('Погасить', 'Өтеу', 'Repay')}</button>` : ''}</div></div>
  <div class="m-pad col">${o.status === 'shipping' ? `<button class="m-btn btn-p" onclick="Shop.receive('${o.id}')">${ic('check-c', 18)}${L('Подтвердить получение', 'Алғанымды растау', 'Confirm receipt')}</button>` : `<button class="m-btn btn-p" onclick="Shop.repeat('${o.id}')">${ic('repeat', 18)}${L('Повторить заказ', 'Тапсырысты қайталау', 'Repeat order')}</button>`}
  <div class="row">${['shipping', 'delivered'].includes(o.status) && !ds ? `<button class="m-btn btn-g" style="height:46px;font-size:13px" onclick="Shop.sheet('problem','${o.id}')">${ic('alert', 16)}${L('Проблема', 'Мәселе', 'Report issue')}</button>` : ''}${o.status === 'delivered' ? (rated ? `<div class="m-btn btn-g" style="height:46px;font-size:13px;cursor:default">${ic('star', 16)}${L('Оценка', 'Баға', 'Rated')} ${rated}/5</div>` : `<button class="m-btn btn-g" style="height:46px;font-size:13px" onclick="Shop.rateOpen('${o.id}')">${ic('star', 16)}${L('Оценить', 'Бағалау', 'Rate')}</button>`) : ''}${o.status === 'new' ? `<button class="m-btn btn-g" style="height:46px;font-size:13px;color:var(--red)" onclick="Shop.cancelOrder('${o.id}')">${ic('x', 16)}${L('Отменить заказ', 'Тапсырыстан бас тарту', 'Cancel order')}</button>` : ''}</div></div></div>`;
};

S.promos = () => {
  const card = pr => { const v = SM.promoProgress(pr); const d = SM.dist(pr.dist); let vis = '';
    if (pr.type === 'nplus1') { const r = v % pr.target; vis = `<div class="sh-n1">${Array.from({ length: pr.target + 1 }, (_, i) => `<i class="${i < r ? 'on' : i === pr.target ? 'free' : ''}" style="${i < r ? 'background:' + pr.color : ''}">${i === pr.target ? ic('gift', 13) : i < r ? ic('check', 12, 3) : ''}</i>`).join('')}</div><div class="xs mut">${promoProgTxt(pr)}</div>`; }
    else if (pr.target) { const g = pr.gift; const src = g && SM.photo('gift_' + g); vis = `<div class="row" style="margin-top:10px">${g ? `<div class="sh-gift" style="background:${g === 'hajj' ? '#1E3A2F' : '#0A1C9E'};color:#fff">${src ? `<img src="${src}" alt="">` : ic(g === 'hajj' ? 'kaaba' : 'fridge', 30)}</div>` : ''}<div style="flex:1">${SM.bar(100 * v / pr.target, pr.color)}<div class="xs mut" style="margin-top:6px">${promoProgTxt(pr)} · ${Math.round(100 * v / pr.target)}%</div></div></div>`; }
    else vis = `<div class="badge plain b-gold" style="margin-top:8px">${pr.pct}% ${pr.type === 'discount' ? L('скидка', 'жеңілдік', 'off') : L('бонусами', 'бонуспен', 'in bonuses')}</div>`;
    return `<div class="m-card"><div class="row">${SM.blogo(pr.brand, 36)}<div style="flex:1;min-width:0"><b class="sm" style="line-height:1.3;display:block">${pr.isNew ? `<span class="badge b-gold" style="margin-right:4px">${L('новая', 'жаңа', 'new')}</span>` : ''}${esc(SM.tx(pr.t))}</b><span class="xs mut">${esc(SM.brand(pr.brand).name)} · ${L('до', 'дейін', 'until')} ${SM.date(pr.ends, true)}</span></div></div>${vis}<div class="xs mut" style="margin-top:8px">${esc(SM.tx(pr.d))}</div></div>`; };
  const bal = SM.D.dists.map(d => [d.id, SM.bonusBal(d.id)]); const tb = bal.reduce((s, x) => s + x[1], 0);
  return `${hdr(L('Акции и бонусы', 'Акциялар мен бонустар', 'Promotions & bonuses'))}<div class="m-fade" style="padding-top:12px">
  <button class="m-card" style="display:block;width:calc(100% - 32px);text-align:left;background:linear-gradient(135deg,#FFF6D9,#FFFBEE);box-shadow:none" onclick="Shop.go('loyalty')"><div class="xs b6" style="color:#7A5A00">${L('Бонусы Sauda Club · из скидок производителей', 'Sauda Club бонустары · өндірушілер жеңілдігінен', 'Sauda Club bonuses · from producer discounts')}</div><div style="font-size:26px;font-weight:800;letter-spacing:-.6px">${SM.money(SM.cbBal())}</div><div class="xs mut" style="margin-top:4px">${SM.lvlName(SM.level())} · +${SM.pct(SM.level().earn)} ${L('с каждого заказа', 'әр тапсырыстан', 'on every order')} · ${SM.num(SM.pts())} ${L('баллов', 'ұпай', 'points')}</div></button>
  ${SM.promosAll().slice().sort((a, b) => !!b.isNew - !!a.isNew).map(card).join('')}</div>`;
};

S.loyalty = () => {
  const lv = SM.level(), nx = SM.nextLevel(), v = SM.vol90('s1'), bal = SM.cbBal(), pend = SM.cbPending(), h = SM.cbHist();
  const pct = nx ? Math.min(100, 100 * (v - lv.from) / (nx.from - lv.from)) : 100;
  return `${hdr('Sauda Club')}<div class="m-fade">
  <div class="cl-hero" style="--l1:${lv.c1};--l2:${lv.c2}"><div class="row" style="justify-content:space-between"><span class="lv-b" style="--l1:rgba(255,255,255,.22);--l2:rgba(255,255,255,.12)">${ic(lv.ic, 13)}${SM.lvlName(lv)}</span><span class="xs" style="opacity:.9;font-weight:600">${L('кешбек', 'кешбэк', 'cashback')} ${SM.pct(lv.earn)}</span></div>
    <div class="big">${SM.money(bal)}</div><div class="xs" style="opacity:.9">${L('на кошельке кешбека', 'кешбэк әмиянында', 'in your cashback wallet')}${pend ? ` · +${SM.money(pend)} ${L('после доставки', 'жеткізуден кейін', 'after delivery')}` : ''}</div>
    <div style="margin-top:14px" class="xs"><div class="row" style="justify-content:space-between;opacity:.92"><span>${L('Закупки за месяц', 'Айлық сатып алу', 'Purchases this month')}: <b>${SM.moneyK(v)}</b></span>${nx ? `<span>${SM.lvlName(nx)}: ${SM.moneyK(nx.from)}</span>` : ''}</div><div class="pb"><i style="width:${pct.toFixed(1)}%"></i></div>
    <div style="margin-top:6px;opacity:.95">${nx ? `${L('Ещё', 'Тағы', 'Another')} <b>${SM.money(nx.from - v)}</b> ${L('до уровня', 'деңгейге дейін', 'to reach')} ${SM.lvlName(nx)} — ${L('кешбек', 'кешбэк', 'cashback')} ${SM.pct(nx.earn)}` : L('Максимальный уровень', 'Ең жоғары деңгей', 'Top level')}</div></div></div>
  <div class="cl-lv">${SM.LEVELS.map(x => `<div class="${x.id === lv.id ? 'on' : ''}" style="--l1:${x.c1};--l2:${x.c2}"><i>${ic(x.ic, 14)}</i><b>${SM.lvlName(x)}</b>${SM.pct(x.earn)}<br>${SM.tx(x.range)}</div>`).join('')}</div>
  <div class="m-card"><b class="sm">${L('Ваши привилегии', 'Сіздің артықшылықтарыңыз', 'Your perks')} · ${SM.lvlName(lv)}</b>${lv.perks.map(p => `<div class="row sm" style="margin-top:8px">${ic('check-c', 16)}<span>${SM.tx(p)}</span></div>`).join('')}
    ${nx ? `<div class="xs mut" style="margin-top:10px">${L('На уровне', 'Деңгейде', 'At')} ${SM.lvlName(nx)}: ${nx.perks.map(p => SM.tx(p)).join(' · ')}</div>` : ''}</div>
  <div class="m-sec"><h3>${L('Баллы и розыгрыши', 'Ұпайлар мен ұтыстар', 'Points & prize draws')}</h3><span class="badge b-gold">${SM.num(SM.pts())} ${L('баллов', 'ұпай', 'pts')}</span></div>
  <div class="m-hs rf-hs">${SM.D.raffles.map(r => { const mine = SM.myTickets(r.id); const ph = r.img && SM.photo(r.img); const can = SM.pts() >= r.cost;
    return `<div class="rf-c"><div class="im ${ph ? '' : 'ic'}">${ph ? `<img src="${ph}" alt="">` : ic(r.ic, 40, 1.4)}</div><b>${esc(SM.tx(r.t))}</b><span class="xs mut">${esc(SM.tx(r.d))}</span><span class="xs">${L('розыгрыш', 'ұтыс', 'draw')} ${SM.date(r.date)} · ${SM.num(r.tickets + mine.length)} ${L('билетов', 'билет', 'tickets')}</span>${mine.length ? `<span class="rf-t">${ic('ticket', 13)} ${mine.map(t => '№' + t.n).join(', ')}</span>` : ''}<button class="btn ${can ? 'btn-p' : 'btn-g'} btn-sm" onclick="Shop.ticket('${r.id}')">${ic('ticket', 14)}${L('Билет', 'Билет', 'Ticket')} · ${r.cost} ${L('баллов', 'ұпай', 'pts')}</button></div>`; }).join('')}</div>
  <p class="xs mut" style="margin:2px 16px 0">${L('1 балл за каждые 1 000 ₸ закупок. На Золоте баллы ×1,5, на Платине ×2.', 'Әр 1 000 ₸ сатып алуға 1 ұпай. Алтында ұпай ×1,5, Платинада ×2.', '1 point per ₸1,000 spent. Gold earns ×1.5, Platinum ×2.')}</p>
  <div class="m-sec"><h3>${L('Миссии', 'Миссиялар', 'Missions')}</h3>${lv.mk > 1 ? `<span class="badge b-gold">×${String(lv.mk).replace('.', ',')}</span>` : ''}</div>
  <div class="m-card">${SM.MISSIONS.map(m => { const ms = SM.missionState(m); const v2 = SM.missionCb(m);
    return `<div class="cl-ms ${ms.claimed ? 'ok' : ''}"><i>${ic(ms.claimed ? 'check' : m.ic, 18)}</i><div style="flex:1;min-width:0"><div class="sm b6" style="line-height:1.3">${esc(SM.tx(m.t))}</div>${ms.b > 1 && !ms.claimed ? `<div style="margin-top:5px">${SM.bar(100 * ms.a / ms.b, 'var(--gold)')}</div><div class="xs mut" style="margin-top:3px">${ms.a} / ${ms.b}</div>` : `<div class="xs" style="color:${ms.claimed ? 'var(--green)' : 'var(--muted)'};font-weight:600">${ms.claimed ? L('Получено', 'Алынды', 'Claimed') + ' +' + SM.money(v2) : '+' + SM.money(v2)}</div>`}</div>
    ${ms.claimed ? '' : ms.done ? `<button class="btn btn-gold btn-sm" onclick="Shop.claim('${m.id}')">${L('Забрать', 'Алу', 'Claim')} +${SM.money(v2)}</button>` : m.id === 'ms_ref' ? `<button class="btn btn-s btn-sm" onclick="Shop.invite()">${L('Пригласить', 'Шақыру', 'Invite')}</button>` : ''}</div>`; }).join('')}
    <div class="cl-code">${ic('users', 18)}<b>BEREKE-25</b><button class="btn btn-p btn-sm" style="background:var(--wa);box-shadow:none" onclick="Shop.invite()">${ic('whatsapp', 15)}${L('Отправить', 'Жіберу', 'Send')}</button></div></div>
  <div class="m-card" style="background:var(--brand-050);box-shadow:none"><div class="row" style="align-items:flex-start">${ic('card', 20)}<div class="sm"><b>${L('Как потратить кешбек', 'Кешбэкті қалай жұмсауға болады', 'How to spend cashback')}</b><div class="xs" style="color:var(--ink-2);margin-top:3px;line-height:1.5">${L('При удалённой оплате Kaspi — в корзине или при оплате счёта. Бонусами закрывается до 20% платежа. Бонусы — из скидок производителей, действуют 12 месяцев.', 'Kaspi арқылы қашықтан төлегенде — себетте немесе шотты төлегенде. Бонуспен төлемнің 20%-на дейін жабылады. Бонустар өндірушілер жеңілдігінен, 12 ай жарамды.', 'With Kaspi remote payment — in the cart or when paying an invoice. Bonuses cover up to 20% of a payment. They come from producer discounts and last 12 months.')}</div></div></div></div>
  <div class="m-sec"><h3>${L('История', 'Тарих', 'History')}</h3></div>
  <div class="m-card">${h.length ? h.slice(0, 12).map(x => `<div class="m-li"><span class="dlogo" style="--c:${x.amt > 0 ? '#0E9F6E' : '#E0A800'};width:34px;height:34px;border-radius:11px">${ic(x.amt > 0 ? 'plus' : 'minus', 16)}</span><div style="flex:1;min-width:0"><div class="sm b6">${SM.cbKind(x)}</div><div class="xs mut">${esc(SM.cbRef(x))} · ${x.tm}</div></div><b class="sm" style="color:${x.amt > 0 ? 'var(--green)' : 'var(--ink)'}">${x.amt > 0 ? '+' : '−'}${SM.money(Math.abs(x.amt))}</b></div>`).join('')
    : [[L('Кешбек за заказ', 'Тапсырыс үшін кешбэк', 'Order cashback'), 'SM-24833 · 14 дек', 1240], [L('Бонус за миссию', 'Миссия бонусы', 'Mission bonus'), L('Первый заказ в чате', 'Чаттағы алғашқы тапсырыс', 'First chat order') + ' · 9 дек', 500], [L('Оплата кешбеком', 'Кешбэкпен төлем', 'Paid with cashback'), 'SM-24811 · 6 дек', -2600], [L('Кешбек за заказ', 'Тапсырыс үшін кешбэк', 'Order cashback'), 'SM-24811 · 6 дек', 980]].map(r => `<div class="m-li"><span class="dlogo" style="--c:${r[2] > 0 ? '#0E9F6E' : '#E0A800'};width:34px;height:34px;border-radius:11px">${ic(r[2] > 0 ? 'plus' : 'minus', 16)}</span><div style="flex:1;min-width:0"><div class="sm b6">${r[0]}</div><div class="xs mut">${r[1]}</div></div><b class="sm" style="color:${r[2] > 0 ? 'var(--green)' : 'var(--ink)'}">${r[2] > 0 ? '+' : '−'}${SM.money(Math.abs(r[2]))}</b></div>`).join('')}</div>
  <div style="height:16px"></div></div>`;
};

S.debts = () => {
  const ds = SM.debtsOf('s1').slice().sort((a2, b2) => (SM.debtLeft(b2) > 0) - (SM.debtLeft(a2) > 0) || (a2.due < b2.due ? -1 : 1));
  const tot = debtTotal(); const lim = me().limit; const res = SM.reserved('s1'); const used = SM.limitUsed('s1');
  return `${hdr(L('Взаиморасчёт', 'Өзара есеп', 'Settlements'))}<div class="m-fade" style="padding-top:12px">
  <button class="sh-strip" style="margin:0 12px 12px" onclick="Shop.go('factoring')">${ic('bank', 18)}<span style="flex:1;text-align:left"><b>${L('Не хватает отсрочки?', 'Кейінге қалдыру жетпей ме?', 'Need more time to pay?')}</b> ${L('Факторинг от банка-партнёра — до 10 млн ₸ на 30–90 дней', 'Серіктес банктен факторинг — 30–90 күнге 10 млн ₸ дейін', 'Factoring from a partner bank — up to ₸10M for 30–90 days')}</span>${ic('chev-r', 16)}</button>
  <div class="m-card" style="background:var(--grad-navy);color:#fff"><div class="xs" style="opacity:.85">${L('К оплате Sauda по счетам', 'Шоттар бойынша Sauda-ға төлеу', 'Owed to Sauda on invoices')}</div><div style="font-size:28px;font-weight:800;letter-spacing:-.6px">${SM.money(tot)}</div>
    <div style="margin-top:10px">${SM.bar(100 * used / lim, 'var(--gold)').replace('pbar', 'pbar" style="background:rgba(255,255,255,.2)')}</div><div class="row xs" style="justify-content:space-between;margin-top:6px;opacity:.9"><span>${L('Лимит занят', 'Лимит пайдаланылды', 'Limit used')} ${Math.round(100 * used / lim)}%</span><span>${L('Свободно', 'Бос', 'Available')} ${SM.money(Math.max(0, lim - used))}</span></div>
    ${res ? `<div class="xs" style="opacity:.85;margin-top:6px">${L('Из них резерв под заказы в пути', 'Оның ішінде жолдағы тапсырыстар резерві', 'Incl. reserve for orders in transit')}: ${SM.money(res)}</div>` : ''}</div>
  ${ds.map(d => { const left = SM.debtLeft(d); const paid = SM.S.paid[d.id]; const closed = !left; const over = !closed && d.due < SM.TODAY; const dd = SM.dist(d.dist); const days = SM.daysBetween(SM.TODAY, d.due); const cr = SM.S.credit[d.id];
    return `<div class="m-card" style="${over ? 'border:1.5px solid var(--red)' : ''}${closed ? ';opacity:.72' : ''}"><div class="row">${SM.dlogo(dd, 38)}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(dd.name))}</b><div class="xs mut">${d.order} · ${d.consign ? L('реализация', 'өткізу', 'consignment') : L('отсрочка', 'мерзім', 'terms') + ' ' + d.terms + ' ' + L('дн.', 'күн', 'days')}</div></div><div style="text-align:right"><b>${SM.money(closed ? (paid ? paid.amt || d.amount : d.amount) : left)}</b><div class="xs" style="font-weight:600;color:${closed ? 'var(--green)' : over ? 'var(--red)' : days <= 3 ? 'var(--amber)' : 'var(--muted)'}">${paid ? L('Оплачено', 'Төленді', 'Paid') + (paid.tm ? ' ' + paid.tm : '') : closed ? L('Закрыт претензией', 'Шағыммен жабылды', 'Closed by claim') : over ? L('Просрочено', 'Мерзімі өтті', 'Overdue') + ' ' + (-days) + ' ' + L('дн.', 'күн', 'd') : days === 0 ? L('Сегодня', 'Бүгін', 'Today') : L('до', 'дейін', 'by') + ' ' + SM.date(d.due)}</div></div></div>
    ${cr ? `<div class="xs" style="color:var(--green);margin-top:6px;font-weight:600">${ic('check', 12, 3)} ${L('Учтена претензия', 'Шағым ескерілді', 'Claim applied')}: −${SM.money(cr)}</div>` : ''}
    ${closed ? '' : `<button class="btn ${over ? 'btn-d' : 'btn-s'} btn-sm" style="width:100%;margin-top:10px" onclick="Shop.sheet('pay','${d.id}')">${ic('card', 16)}${L('Оплатить через Kaspi', 'Kaspi арқылы төлеу', 'Pay via Kaspi')}</button>`}</div>`; }).join('')}
  <div class="m-card" style="background:var(--violet-bg);box-shadow:none"><div class="row">${ic('sparkle', 22)}<div class="sm"><b>${L('Скоро: кредит магазину от ИИ', 'Жақында: ЖИ-ден дүкенге несие', 'Coming soon: AI credit for shops')}</b><div class="xs mut">${L('Лимит по истории заказов и оплат — без залога', 'Тапсырыс және төлем тарихы бойынша лимит — кепілсіз', 'Limit based on order and payment history — no collateral')}</div></div></div></div></div>`;
};

const STATIC_N = () => [
    { ic: 'sparkle', c: 'var(--gold-bg)', cc: '#8A6500', u: 1, t: L('Молоко Ақ Қар закончится завтра', 'Ақ Қар сүті ертең бітеді', 'Ak Kar milk runs out tomorrow'), d: L('Остаток 4 блока, продаёте 3 в день. Дозаказать 14 блоков?', 'Қалдық 4 блок, күніне 3 сатасыз. 14 блок тапсырыс берейік пе?', '4 cases left, you sell 3 a day. Reorder 14?'), tm: '10:20', go: 'reorder' },
    { ic: 'truck', c: 'var(--cyan-bg)', cc: 'var(--cyan)', u: 1, t: L('Заказ в пути', 'Тапсырыс жолда', 'Order on the way'), d: L('Нур Трейд: курьер будет через 40 минут', 'Нур Трейд: курьер 40 минуттан кейін болады', 'Nur Trade: courier in 40 minutes'), tm: '09:55', go: 'orders' },
    { ic: 'clock', c: 'var(--amber-bg)', cc: 'var(--amber)', u: 1, t: L('Платёж через 2 дня', 'Төлем 2 күннен кейін', 'Payment due in 2 days'), d: L('Нур Трейд — 412 000 ₸ до 18 декабря', 'Нур Трейд — 412 000 ₸ 18 желтоқсанға дейін', 'Nur Trade — ₸412,000 by Dec 18'), tm: '09:00', go: 'debts' },
    { ic: 'gift', c: 'var(--red-bg)', cc: 'var(--red)', t: L('Ещё 3 блока — и 11-й бесплатно', 'Тағы 3 блок — 11-сі тегін', '3 more cases — the 11th is free'), d: 'Coca-Cola · Нур Трейд', tm: L('Вчера', 'Кеше', 'Yesterday'), go: 'promos' },
    { ic: 'check-c', c: 'var(--green-bg)', cc: 'var(--green)', t: L('Заказ доставлен', 'Тапсырыс жеткізілді', 'Order delivered'), d: L('Sauda Market · оцените доставку', 'Sauda Market · жеткізуді бағалаңыз', 'Sauda Market · rate the delivery'), tm: L('Вчера', 'Кеше', 'Yesterday'), go: 'brands' },
    { ic: 'megaphone', c: 'var(--brand-050)', cc: 'var(--brand)', t: L('Новинка: Рахат новогодние наборы −7%', 'Жаңалық: Рахат жаңажылдық жиынтықтары −7%', 'New: Rakhat New Year boxes −7%'), d: 'Дала Фудс', tm: '14 ' + L('дек', 'жел', 'Dec'), go: 'catalog' }];
S.notif = () => {
  const dyn = SM.notifs('shop'); const fresh = !SM.S.flags.nSeen;
  setTimeout(() => { let ch = 0; dyn.forEach(n => { if (n.u) { n.u = 0; ch = 1; } }); if (!SM.S.flags.nSeen) { SM.S.flags.nSeen = Date.now(); ch = 1; } if (ch) SM.persist(); }, 0);
  const row = (icn, bg, cc, t, d, tm, u, go) => `<button class="sh-nf ${u ? 'u' : ''}" style="width:100%;text-align:left" onclick="${go}"><i style="background:${bg};color:${cc}">${ic(icn, 20)}</i><div style="flex:1;min-width:0"><b class="sm">${esc(t)}</b><div class="xs mut">${esc(d)}</div></div><span class="xs mut2">${tm}</span></button>`;
  return `${hdr(L('Уведомления', 'Хабарламалар', 'Notifications'))}<div class="m-fade">${dyn.map(n => { const c = NCOL[n.ic] || NCOL.box; return row(n.ic, c[0], c[1], SM.tx(n.t), SM.tx(n.d), n.tm, n.u, ngo(n.go)); }).join('')}${STATIC_N().map(n => row(n.ic, n.c, n.cc, SM.nm(n.t), SM.nm(n.d), n.tm, n.u && fresh, `Shop.go('${n.go}')`)).join('')}</div>`;
};

S.factoring = () => {
  const f = SM.S.factor, deals = SM.factorDeals('s1'); const used = SM.factorUsed('s1'), lim = SM.FACT.limit;
  const fee30 = SM.pct(SM.FACT.fee);
  if (f.st === 'review') return `${hdr(L('Факторинг', 'Факторинг', 'Factoring'))}<div class="m-fade"><div class="m-card fk-scan"><div class="sp"></div><b style="font-size:17px">${L('Банк-партнёр проверяет заявку', 'Серіктес банк өтінімді тексеруде', 'The partner bank is reviewing')}</b><p class="sm mut" style="margin:6px 0 0">${L('Смотрим историю закупок и оплат в Sauda за 9 месяцев — без справок и залога', 'Sauda-дағы 9 айлық сатып алу және төлем тарихын қарап жатырмыз — анықтамасыз және кепілсіз', 'Checking 9 months of purchases and payments in Sauda — no paperwork, no collateral')}</p></div></div>`;
  if (f.st !== 'on') return `${hdr(L('Факторинг', 'Факторинг', 'Factoring'))}<div class="m-fade">
  <div class="fk-hero"><span class="tg">${ic('bank', 13)}${L('Новое · вместе с банком-партнёром', 'Жаңа · серіктес банкпен бірге', 'New · with a partner bank')}</span>
    <h3>${L('Закупайте сейчас — платите через 30–90 дней', 'Қазір сатып алыңыз — 30–90 күннен кейін төлеңіз', 'Buy now — pay in 30–90 days')}</h3>
    <p>${L('Банк сразу оплачивает ваш заказ Sauda, а вы возвращаете деньги банку позже — через 30, 60 или 90 дней. Лимит считает ИИ-скоринг по истории закупок и оплат.', 'Банк тапсырысыңызды Sauda-ға бірден төлейді, ал сіз ақшаны банкке кейін — 30, 60 не 90 күннен соң қайтарасыз. Лимитті ЖИ-скоринг есептейді.', 'The bank pays Sauda for your order right away; you repay the bank later, in 30, 60 or 90 days. AI scoring sets the limit from your purchase and payment history.')}</p>
    <div class="fk-how">
      <div><i>1</i><span><b>${L('Заявка за минуту', 'Бір минутта өтінім', 'Apply in a minute')}</b>${L('Подпись ЭЦП — справки и залог не нужны', 'ЭЦҚ қолтаңбасы — анықтама мен кепіл керек емес', 'E-signature only — no paperwork or collateral')}</span></div>
      <div><i>2</i><span><b>${L('Лимит по истории в Sauda', 'Sauda тарихы бойынша лимит', 'Limit from your Sauda history')}</b>${L('ИИ-скоринг смотрит закупки, оплаты и продажи по кассе', 'ЖИ-скоринг сатып алу, төлем және касса сатылымын қарайды', 'AI scoring looks at purchases, payments and till sales')}</span></div>
      <div><i>3</i><span><b>${L('Оплата «Факторинг» в корзине', 'Себетте «Факторинг» төлемі', '“Factoring” at checkout')}</b>${L('Банк платит Sauda в день доставки', 'Банк Sauda-ға жеткізу күні төлейді', 'The bank pays Sauda on delivery day')}</span></div>
    </div></div>
  <div class="m-card"><div class="xs mut b6">${L('Предварительный лимит для «Береке»', '«Береке» үшін алдын ала лимит', 'Pre-approved limit for Bereke')}</div><div style="font-size:26px;font-weight:700;letter-spacing:-.5px;margin:2px 0 2px">${L('до', 'дейін', 'up to')} ${SM.money(SM.FACT.max)}</div><div class="xs mut">${L('итоговый лимит банк назначит после проверки', 'соңғы лимитті банк тексеруден кейін белгілейді', 'the bank sets the final limit after review')}</div>
    <div class="fk-tr">${SM.FACT.terms.map(t => `<div><b>${t} ${L('дней', 'күн', 'days')}</b><span>${SM.pct(SM.FACT.fee * t / 30)} ${L('комиссия', 'комиссия', 'fee')}</span></div>`).join('')}</div>
    <div class="fk-note">${ic('info', 14)}<span>${L('Нажимая кнопку, вы соглашаетесь передать банку-партнёру историю закупок и оплат из Sauda. Банк — лицензированная организация АРРФР.', 'Батырманы басу арқылы сіз серіктес банкке Sauda-дағы сатып алу және төлем тарихын беруге келісесіз. Банк — ҚНРДА лицензиясы бар ұйым.', 'By tapping you agree to share your Sauda purchase and payment history with the partner bank, an ARDFM-licensed lender.')}</span></div></div>
  <div class="m-pad"><button class="m-btn btn-p" onclick="Shop.fApply()">${ic('shield', 18)}${L('Подписать ЭЦП и отправить', 'ЭЦҚ-мен қол қойып, жіберу', 'Sign with e-signature & send')}</button></div></div>`;
  const open = deals.filter(o => !SM.S.fpaid[o.id]); const toRepay = open.filter(o => o.status === 'delivered').reduce((t, o) => t + SM.fLeft(o), 0);
  return `${hdr(L('Факторинг', 'Факторинг', 'Factoring'))}<div class="m-fade">
  <div class="fk-lim"><small>${L('Доступно для закупок', 'Сатып алуға қолжетімді', 'Available for purchases')}</small><div class="v">${SM.money(lim - used)}</div><div class="pb"><i style="width:${Math.min(100, 100 * used / lim)}%"></i></div><div class="row2"><span>${L('Использовано', 'Пайдаланылды', 'Used')} ${SM.money(used)}</span><span>${L('Лимит', 'Лимит', 'Limit')} ${SM.money(lim)}</span></div>
    <div class="bk">${ic('bank', 16)}<span>${L('Банк-партнёр · комиссия', 'Серіктес банк · комиссия', 'Partner bank · fee')} ${fee30} ${L('за 30 дней · без залога', '30 күнге · кепілсіз', 'per 30 days · no collateral')}</span></div></div>
  ${toRepay ? `<div class="m-card"><div class="row"><span style="flex:1"><div class="xs mut b6">${L('К погашению банку', 'Банкке өтеуге', 'To repay the bank')}</div><b style="font-size:20px">${SM.money(toRepay)}</b></span><span class="kp" style="background:#1D5BE8;color:#fff;font-weight:700;font-size:12px;padding:4px 8px;border-radius:6px">Kaspi</span></div></div>` : ''}
  <div class="m-card"><b class="sm">${L('Мои сделки', 'Менің мәмілелерім', 'My deals')}</b>
    ${deals.length ? deals.map(o => { const d = SM.dist(o.dist); const paid = SM.S.fpaid[o.id]; const dl = o.status === 'delivered';
      return `<div class="fk-deal"><button style="display:contents" onclick="Shop.openOrder('${o.id}')">${SM.dlogo(d, 38)}<span class="t"><b>${o.id} · ${esc(SM.nm(d.name))}</b><small>${paid ? L('Погашено', 'Өтелді', 'Repaid') + ' ' + paid.tm : dl ? L('Банк оплатил заказ', 'Банк тапсырысты төледі', 'The bank paid the order') : L('Банк оплатит после доставки', 'Банк жеткізуден кейін төлейді', 'Bank pays on delivery')} · ${o.fTerm} ${L('дн.', 'күн', 'days')}</small></span></button>
        <span class="s"><b>${SM.money(SM.toPay(o) + SM.fFee(o))}</b>${paid ? `<small style="color:var(--green);font-weight:600">${ic('check-c', 11)} ${L('закрыто', 'жабылды', 'closed')}</small>` : dl ? `<small class="r">${L('до', 'дейін', 'by')} ${SM.date(SM.fDue(o))}</small>` : `<small>${L('комиссия', 'комиссия', 'fee')} ${SM.money(SM.fFee(o))}</small>`}</span>
        ${dl && !paid ? `<button class="btn btn-sm" style="background:#1D5BE8;color:#fff;flex:0 0 auto" onclick="Shop.fRepay('${o.id}')">${L('Погасить', 'Өтеу', 'Repay')}</button>` : ''}</div>`; }).join('')
      : `<div class="xs mut" style="padding:10px 0 4px">${L('Сделок пока нет. В корзине выберите оплату «Факторинг» — банк оплатит заказ.', 'Әзірге мәміле жоқ. Себетте «Факторинг» төлемін таңдаңыз — банк тапсырысты төлейді.', 'No deals yet. Choose “Factoring” in the cart and the bank pays for the order.')}</div>`}</div>
  <div class="m-pad"><button class="m-btn btn-p" onclick="Shop.tab('catalog')">${ic('cart', 18)}${L('Купить в факторинг', 'Факторингпен сатып алу', 'Buy with factoring')}</button></div></div>`;
};
S.profile = () => {
  const s = me();
  return `${hdr(L('Профиль', 'Профиль', 'Profile'), { noBack: st.stack.length === 1 })}<div class="m-fade q-prof" style="padding-top:12px">
  <div class="m-card"><div class="row"><span class="sh-av" style="width:54px;height:54px;font-size:18px">ЕА</span><div style="flex:1"><b>${esc(SM.nm(s.owner))}</b><div class="xs mut">${SM.tx(SM.D.me.role)} · ${s.phone}</div></div><span class="badge b-green">${L('Проверен', 'Тексерілді', 'Verified')}</span></div></div>
  ${clubStrip().replace('sh-club m-fade', 'sh-club').replace('margin:12px 16px 0', '')}<div style="height:12px"></div>
  <button class="m-card" style="display:flex;gap:12px;align-items:center;width:calc(100% - 32px);text-align:left" onclick="Shop.go('factoring')"><span class="dlogo" style="--c:#1F1F1F;width:40px;height:40px">${ic('bank', 20)}</span><span style="flex:1;min-width:0"><b class="sm">${L('Факторинг', 'Факторинг', 'Factoring')}</b><span class="xs mut" style="display:block">${SM.factorOn() ? L('доступно', 'қолжетімді', 'available') + ' ' + SM.money(SM.factorLeft('s1')) : SM.S.factor.st === 'review' ? L('банк проверяет заявку', 'банк өтінімді тексеруде', 'the bank is reviewing') : L('закупки за счёт банка · до 10 млн ₸ на 30–90 дней', 'банк есебінен сатып алу · 30–90 күнге 10 млн ₸ дейін', 'buy on the bank · up to ₸10M for 30–90 days')}</span></span>${SM.factorOn() ? '' : `<span class="badge b-red">${L('Новое', 'Жаңа', 'New')}</span>`}${ic('chev-r', 16)}</button>
  <div class="m-card"><div class="xs mut b6" style="margin-bottom:4px">${L('Юрлицо', 'Заңды тұлға', 'Legal entity')}</div>
    <div class="sh-kv"><span>${L('Название', 'Атауы', 'Name')}</span><b>${esc(SM.nm(s.legal))}</b></div><div class="sh-kv"><span>${L('ИИН/БИН', 'ЖСН/БСН', 'IIN/BIN')}</span><b>${s.bin}</b></div><div class="sh-kv"><span>${L('Тип', 'Түрі', 'Type')}</span><b>${SM.tx(SM.D.shopTypes[s.type])}</b></div><div class="sh-kv"><span>${L('Лимит по счетам', 'Шот лимиті', 'Invoice limit')}</span><b>${SM.money(s.limit)}</b></div></div>
  <div class="m-card"><div class="row" style="margin-bottom:4px"><b class="sm" style="flex:1">${L('Торговые точки', 'Сауда нүктелері', 'Store points')}</b><button class="xs b6" style="color:var(--brand)" onclick="SM.toast(L('Новая точка добавлена на модерацию','Жаңа нүкте модерацияға жіберілді','New point sent for review'))">+ ${L('Добавить', 'Қосу', 'Add')}</button></div>${SM.D.me.points.map(p => `<div class="m-li">${ic('store', 20)}<div style="flex:1"><div class="sm b6">${esc(SM.tx(p))}</div><div class="xs mut">${esc(SM.nm(p.addr))}</div></div>${p.id === st.point ? `<span style="color:var(--brand)">${ic('check-c', 20)}</span>` : ''}</div>`).join('')}</div>
  <div class="m-card"><b class="sm">${L('Сотрудники', 'Қызметкерлер', 'Staff')}</b>${SM.D.me.staff.map(u => `<div class="m-li"><span class="sh-av" style="width:34px;height:34px;font-size:12px">${u.name.split(' ').map(x => x[0]).join('')}</span><div style="flex:1"><div class="sm b6">${esc(SM.nm(u.name))}</div><div class="xs mut">${SM.tx(u.role)}</div></div></div>`).join('')}</div>
  <div class="m-card"><div class="row"><span class="dlogo" style="--c:#2E7D32;width:40px;height:40px">${ic('receipt', 20)}</span><div style="flex:1"><b class="sm">${L('Касса', 'Касса', 'POS')}: ${s.pos}</b><div class="xs" style="color:var(--green)">● ${L('подключена · остатки каждые 15 мин', 'қосылған · қалдық әр 15 мин', 'connected · stock every 15 min')}</div></div></div><div class="xs mut" style="margin-top:8px">${L('Также поддерживаем: Kaspi POS, ReKassa, iiko, R-Keeper, Poster, 1С:Розница', 'Сондай-ақ: Kaspi POS, ReKassa, iiko, R-Keeper, Poster, 1С:Розница', 'Also supported: Kaspi POS, ReKassa, iiko, R-Keeper, Poster, 1C:Retail')}</div></div>
  <div class="m-card">${[['file', L('Документы и ЭСФ', 'Құжаттар және ЭШФ', 'Documents & e-invoices'), () => ''], ['globe', L('Язык', 'Тіл', 'Language'), () => ''], ['chat', L('Поддержка', 'Қолдау', 'Support'), () => ''], ['logout', L('Выйти', 'Шығу', 'Sign out'), () => '']].map((r, i) => `<button class="m-li" style="width:100%;text-align:left" onclick="Shop.prof(${i})">${ic(r[0], 20)}<span class="sm b6" style="flex:1">${r[1]}</span>${i === 1 ? `<span class="xs mut">${SM.lang.toUpperCase()}</span>` : ''}${ic('chev-r', 16)}</button>`).join('')}</div></div>`;
};

/* ---------------- шторки ---------------- */
const SHEETS = {
  point: () => `<h3 class="b8" style="font-size:17px;margin-bottom:10px">${L('Торговая точка', 'Сауда нүктесі', 'Store point')}</h3>${SM.D.me.points.map(p => `<button class="sh-ent ${p.id === st.point ? 'on' : ''}" onclick="Shop.point('${p.id}')">${ic('store', 22)}<div style="flex:1"><b class="sm">${esc(SM.tx(p))}</b><div class="xs mut">${esc(SM.nm(p.addr))}</div></div></button>`).join('')}`,
  filter: () => `<h3 class="b8" style="font-size:17px;margin-bottom:10px">${L('Бренд', 'Бренд', 'Brand')}</h3><button class="sh-ent ${!st.distF ? 'on' : ''}" onclick="Shop.distF(null)">${ic('grid', 22)}<b class="sm">${L('Все бренды', 'Барлық брендтер', 'All brands')}</b></button>${SM.D.brands.map(b => `<button class="sh-ent ${st.distF === b.id ? 'on' : ''}" onclick="Shop.distF('${b.id}')">${SM.blogo(b, 36)}<div style="flex:1"><b class="sm">${esc(b.name)}</b><div class="xs mut">★ ${b.rating}</div></div></button>`).join('')}`,
  rate: id => { const o = SM.order(id) || myOrders()[0]; return `<h3 class="b8" style="font-size:17px;text-align:center">${L('Как прошла доставка?', 'Жеткізу қалай өтті?', 'How was the delivery?')}</h3><p class="sm mut" style="text-align:center">${esc(SM.nm(SM.dist(o.dist).name))} · ${o.id}</p><div class="sh-stars">${[1, 2, 3, 4, 5].map(i => `<button aria-label="${i}" onclick="Shop.rate(${i})"><svg viewBox="0 0 24 24" style="fill:${i <= st.rated ? 'var(--gold)' : '#E1E6EA'}"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></button>`).join('')}</div><div class="chips" style="justify-content:center">${[L('Вовремя', 'Уақытында', 'On time'), L('Всё целое', 'Бәрі бүтін', 'Nothing damaged'), L('Вежливый курьер', 'Сыпайы курьер', 'Polite courier'), L('Недовоз', 'Толық әкелмеді', 'Short delivery')].map(c => `<button class="chip" onclick="this.classList.toggle('on')">${c}</button>`).join('')}</div><button class="m-btn btn-p" style="margin-top:16px" onclick="Shop.rateSave('${o.id}')">${L('Отправить', 'Жіберу', 'Submit')}</button>`; },
  problem: id => `<h3 class="b8" style="font-size:17px;margin-bottom:4px">${L('Что случилось?', 'Не болды?', 'What went wrong?')}</h3><p class="xs mut" style="margin-bottom:10px">${id} · ${L('претензию рассмотрит Sauda, ответ — до 24 часов', 'шағымды Sauda қарайды, жауап — 24 сағатқа дейін', 'Sauda reviews the claim within 24 hours')}</p>${Object.keys(SM.DISPUTE).map(k => `<button class="sh-ent" onclick="Shop.claimT('${id}','${k}')">${ic(SM.DISPUTE[k].ic, 20)}<b class="sm">${SM.tx(SM.DISPUTE[k].t)}</b></button>`).join('')}`,
  problem2: a => { const o = SM.order(a.id); return `<h3 class="b8" style="font-size:17px;margin-bottom:4px">${L('Какой товар?', 'Қай тауар?', 'Which product?')}</h3><p class="xs mut" style="margin-bottom:10px">${SM.tx(SM.DISPUTE[a.t].t)} · ${o.id}</p>${o.items.filter(i => !i.gift).map(i => `<button class="sh-ent" onclick="Shop.claimP('${o.id}','${a.t}','${i.pid}')">${SM.pimg(i.pid, '', 'width:40px;height:40px;border-radius:10px;flex:0 0 auto')}<div style="flex:1;min-width:0"><b class="sm">${esc(SM.pname(i.pid))}</b><div class="xs mut">1 ${SM.unit(SM.prod(i.pid).unit)} · ${SM.money(i.price)}</div></div></button>`).join('')}`; },
  pay: id => { const d = SM.debtsAll().find(x => x.id === id); const left = SM.debtLeft(d); const cbu = st.payCb ? SM.cbMax(left) : 0;
    return `<h3 class="b8" style="font-size:17px;text-align:center">${L('Оплата счёта', 'Шотты төлеу', 'Pay invoice')}</h3><p class="sm mut" style="text-align:center">${esc(SM.nm(SM.dist(d.dist).name))} · ${d.order}</p><div style="font-size:32px;font-weight:800;text-align:center;margin:14px 0 4px;letter-spacing:-.8px">${SM.money(left - cbu)}</div>${cbu ? `<p class="xs" style="text-align:center;color:var(--green);font-weight:600;margin-bottom:10px">${L('долг', 'қарыз', 'debt')} ${SM.money(left)} − ${L('кешбек', 'кешбэк', 'cashback')} ${SM.money(cbu)}</p>` : '<div style="height:10px"></div>'}
    <div class="sh-ent" style="cursor:default">${ic('coins', 22)}<div style="flex:1"><b class="sm">${L('Списать кешбек', 'Кешбэкті жұмсау', 'Use cashback')}</b><div class="xs mut">${L('доступно', 'қолжетімді', 'available')} ${SM.money(SM.cbBal())} · ${L('до 20% платежа', 'төлемнің 20%-на дейін', 'up to 20% of the payment')}</div></div><button class="tgl ${st.payCb ? 'on' : ''}" onclick="Shop.payCbT('${id}')" aria-label="${L('Кешбек', 'Кешбэк', 'Cashback')}"></button></div>
    <div class="sh-ent on"><span class="dlogo" style="--c:#1D5BE8;width:40px;height:40px">K</span><div style="flex:1"><b class="sm">Kaspi Pay</b><div class="xs mut">${L('Счёт ИП · •• 4417', 'ЖК шоты · •• 4417', 'Business account · •• 4417')}</div></div>${ic('check-c', 22)}</div><button class="m-btn" style="background:#1D5BE8;color:#fff;margin-top:6px" onclick="Shop.payDebt('${id}')">${L('Оплатить в Kaspi', 'Kaspi-де төлеу', 'Pay in Kaspi')} · ${SM.money(left - cbu)}</button><p class="xs mut" style="text-align:center;margin-top:10px">${L('Оплата сразу закроет счёт в 1С Sauda', 'Төлем Sauda 1С-індегі шотты бірден жабады', 'The payment closes the invoice in Sauda 1C at once')}${d.due >= SM.TODAY ? ' · ' + L('оплата в срок засчитается в миссию', 'мерзімінде төлем миссияға есептеледі', 'paying on time counts toward a mission') : ''}</p>`; }
};

/* ================= РЕНДЕР ================= */
const TABS = [['home', 'home', () => L('Главная', 'Басты', 'Home')], ['catalog', 'grid', () => L('Каталог', 'Каталог', 'Catalogue')], ['chat', 'sparkle', () => L('ИИ-заказ', 'ЖИ-тапсырыс', 'AI order')], ['cart', 'cart', () => L('Корзина', 'Себет', 'Cart')], ['orders', 'receipt', () => L('Заказы', 'Тапсырыстар', 'Orders')]];
const TABOF = { scan: 'catalog', home: 'home', catalog: 'catalog', search: 'catalog', product: 'catalog', distributor: 'catalog', brands: 'catalog', reorder: 'chat', chat: 'chat', photo: 'chat', cart: 'cart', success: 'cart', orders: 'orders', order: 'orders', promos: 'home', debts: 'home', notif: 'home', profile: 'home', loyalty: 'home', factoring: 'home' };
function draw(top) {
  if (!root) return;
  const c = cur(); const scr = root.querySelector('.m-scr'); if (!scr) return;
  const body = scr.querySelector('.m-body'); const keep = top ? 0 : body.scrollTop;
  const inVal = (document.getElementById('shIn') || {}).value;
  body.innerHTML = (S[c.s] || S.home)(c.p || {}) + (st.sheet ? sheet(SHEETS[st.sheet.k](st.sheet.a)) : '');
  if (c.s === 'chat') { body.scrollTop = body.scrollHeight; const i = document.getElementById('shIn'); if (i && inVal) i.value = inVal; }
  else body.scrollTop = keep;
  const tabv = c.s !== 'login' && c.s !== 'product'; const tb = scr.querySelector('.m-tab'); tb.classList.toggle('hidden', !tabv);
  const act = TABOF[c.s]; const cnt = SM.cart.count();
  tb.innerHTML = TABS.map(t => t[0] === 'chat' ? `<button class="k-mid ${act === 'chat' ? 'on' : ''}" onclick="Shop.tab('chat')"><i>${ic('sparkle', 24)}</i>${t[2]()}</button>` : `<button class="${act === t[0] ? 'on' : ''}" onclick="Shop.tab('${t[0]}')">${ic(t[1], 23)}${t[0] === 'cart' && cnt ? `<span class="cnt">${cnt}</span>` : ''}${t[2]()}</button>`).join('');
  scr.querySelector('.m-sbar').style.setProperty('--sbar-bg', c.s === 'distributor' ? SM.dist(c.p.id || 'd1').color : c.s === 'login' ? (st.login === 0 ? 'transparent' : '#FFFFFF') : '#FFFFFF');
  scr.querySelector('.m-sbar').style.setProperty('--sbar-c', c.s === 'distributor' || (c.s === 'login' && st.login === 0) ? '#fff' : 'var(--ink)');
  drawIndex();
  if (SM.visit) SM.visit('shop:' + c.s);
  if (c.s !== 'login') push();
}
/* Пуш как на телефоне: событие от дистрибьютора или Sauda, которое магазин ещё не видел */
let pushT;
function push() {
  const ns = SM.notifs('shop').filter(x => !x.shown); if (!ns.length || !root) return;
  ns.forEach(x => { x.shown = 1; }); SM.persist(); const n = ns.find(x => x.ic === 'crown') || ns.find(x => x.ic === 'coins') || ns[0];
  const scr = root.querySelector('.m-scr'); if (!scr) return; let el = scr.querySelector('.sh-push');
  if (!el) { el = document.createElement('button'); el.className = 'sh-push'; scr.appendChild(el); }
  const c = NCOL[n.ic] || NCOL.box;
  el.innerHTML = `<i style="background:${c[0]};color:${c[1]}">${ic(n.ic, 18)}</i><div style="flex:1;min-width:0"><b>${esc(SM.tx(n.t))}</b><span>${esc(SM.tx(n.d))}</span></div><small>${ns.length > 1 ? '+' + (ns.length - 1) : L('сейчас', 'қазір', 'now')}</small>`;
  el.onclick = () => { el.classList.remove('show'); n.u = 0; SM.persist(); new Function(ngo(n.go))(); };
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(pushT); pushT = setTimeout(() => { el.classList.remove('show'); setTimeout(push, 450); }, 4200);
}
function drawIndex() {
  const ix = root.querySelector('.m-index'); if (!ix) return; const c = cur(); let n = 0;
  ix.innerHTML = MAP.map(g => `<div class="grp"><h4>${g.g()}</h4>${g.items.map(it => { n++; return `<button class="${c.s === it[0] ? 'on' : ''}" onclick="Shop.jump('${it[0]}')"><i>${n}</i>${it[1]()}</button>`; }).join('')}</div>`).join('')
    + `<div class="m-note">${ic('info', 15)} ${(NOTES[c.s] || NOTES.home)()}</div>`;
}
const SB = `<span>9:41</span><span class="ic"><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3A10.2 10.2 0 0 0 8 .7 10.2 10.2 0 0 0 .8 3.6L2 4.9a8.5 8.5 0 0 1 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4.3c-1.8 0-3.5.7-4.7 1.8l1.3 1.3A4.9 4.9 0 0 1 8 6.1zM8 9.7l2-2a2.8 2.8 0 0 0-4 0z"/></svg><svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" opacity=".5"/></svg></span>`;

SM.css('shop-mvp', `
.k-q{position:relative}.k-bc{margin-left:auto;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;color:var(--brand);background:var(--brand-050);flex:none}
.sh-bn.rf{background:linear-gradient(118deg,#071B42 0%,#0C2C68 55%,#1D5BE8 100%)}.sh-bn.rf .rf-ph{position:absolute;right:16px;top:50%;transform:translateY(-50%) rotate(-12deg);color:rgba(255,255,255,.9);filter:drop-shadow(0 8px 18px rgba(0,0,0,.35))}
.q-grp .gh .gi{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--brand-050);color:var(--brand);flex:none}
.sh-sauda .sh-meta{margin-top:10px}.sh-sauda .sh-meta b{font-weight:700;color:var(--ink)}
.rf-hs{padding-bottom:6px}.rf-c{flex:0 0 200px;background:#fff;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:5px;scroll-snap-align:start}
.rf-c .im{height:96px;border-radius:12px;overflow:hidden;background:#F2F4F7;display:grid;place-items:center;margin-bottom:4px}.rf-c .im img{width:100%;height:100%;object-fit:cover}.rf-c .im.ic{background:linear-gradient(135deg,#0C2C68,#1D5BE8);color:#fff}
.rf-c b{font-size:14px;line-height:1.25}.rf-c .btn{margin-top:4px;justify-content:center}.rf-t{font-size:11.5px;font-weight:700;color:var(--brand);display:flex;gap:4px;align-items:center}
.sc-cam{min-height:100%;display:flex;flex-direction:column;background:#0B0F19;color:#fff}
.sc-top{display:flex;align-items:center;gap:8px;padding:8px 12px}.sc-top b{flex:1;text-align:center;font-size:16px}.sc-top .m-back,.sc-top .m-ibtn{color:#fff;background:rgba(255,255,255,.12)}
.sc-view{position:relative;height:300px;margin:4px 12px 0;border-radius:18px;overflow:hidden;background:#222}.sc-view>img{width:100%;height:100%;object-fit:cover;filter:brightness(.55) saturate(.9)}
.sc-frame{position:absolute;left:50%;top:44%;width:230px;height:120px;transform:translate(-50%,-50%)}.sc-frame.sq{width:190px;height:190px}
.sc-frame i{position:absolute;width:28px;height:28px;border:3px solid #fff}.sc-frame i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0;border-radius:10px 0 0 0}.sc-frame i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0;border-radius:0 10px 0 0}.sc-frame i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 10px}.sc-frame i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 10px 0}
.sc-frame em{position:absolute;left:10px;right:10px;top:50%;height:2px;background:#3B7BFF;box-shadow:0 0 12px #3B7BFF;opacity:.35}.sc-frame.on em{opacity:1;animation:scl 1.4s ease-in-out infinite}
@keyframes scl{0%,100%{top:14%}50%{top:86%}}
.sc-frame .qrimg{position:absolute;inset:20px;background:#fff;border-radius:8px;padding:6px;display:grid;place-items:center;opacity:.92}.sc-frame .qrimg svg{width:100%;height:100%}
.sc-hint{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:13px;font-weight:600;text-shadow:0 1px 6px rgba(0,0,0,.6);padding:0 20px}
.sc-pop{position:absolute;left:12px;right:12px;top:12px;background:rgba(255,255,255,.96);color:var(--ink);border-radius:12px;padding:8px 12px;display:flex;gap:8px;align-items:center;font-size:13px;font-weight:700;animation:scp .35s ease}.sc-pop svg{color:var(--green);flex:none}.sc-pop span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sc-pop small{font-weight:500;color:var(--muted)}
@keyframes scp{from{transform:translateY(-8px);opacity:0}}
.sc-list{flex:1;background:var(--bg);color:var(--ink);border-radius:20px 20px 0 0;margin-top:12px;padding:14px 16px 90px}.sc-list .q-li{background:#fff;border-radius:14px;padding:8px 10px;margin-bottom:8px}
.sc-bar{position:sticky;bottom:0;display:flex;gap:10px;padding:10px 16px calc(14px + env(safe-area-inset-bottom));background:var(--bg)}.sc-bar .m-btn{flex:1}
@media (prefers-reduced-motion:reduce){.sc-frame.on em{animation:none;top:50%}.sc-pop{animation:none}}
`);

/* ================= ДЕЙСТВИЯ ================= */
const Shop = window.Shop = {
  /* клавиатура экрана «Номер телефона»: обновляем поле на месте, без перерисовки экрана */
  key(k) { let n = st.phone || ''; n = k === '⌫' ? n.slice(0, -1) : n.length < 10 ? n + k : n; st.phone = n;
    const b = document.getElementById('lnNum'), g = document.getElementById('lnGo'); if (!b) return;
    b.innerHTML = n ? fmtPhone(n) : '<span>700 000 00 00</span>'; b.parentNode.classList.toggle('has', !!n); g.disabled = n.length !== 10; },
  _screens: S, _sheets: SHEETS, _st: () => st,
  go(s, p) { st.sheet = null; st.stack.push({ s, p: p || {} }); draw(true); },
  back() { st.sheet = null; if (st.stack.length > 1) st.stack.pop(); else st.stack = [{ s: 'home', p: {} }]; draw(true); },
  tab(s) { st.sheet = null; st.stack = [{ s, p: {} }]; draw(true); },
  jump(s) { if (s === 'login') { st.login = 0; st.stack = [{ s: 'login', p: {} }]; draw(true); return; } const base = { product: { id: 'p01' }, distributor: { id: 'sm' }, order: { id: (myOrders().find(o => o.status === 'shipping') || myOrders()[0]).id } }[s] || {};
    if (s === 'success' && !st.lastMade.length) st.lastMade = myOrders().slice(0, 1).map(o => o.id);
    st.stack = TABOF[s] === s ? [{ s, p: base }] : [{ s: TABOF[s], p: {} }, { s, p: base }]; st.sheet = null; draw(true); },
  login(n) { if (n === 9) { st.stack = [{ s: 'home', p: {} }]; draw(true); if (st.login === 2) { SM.S.flags['e:act'] = Date.now(); SM.save(); } if (st.login === 2) SM.toast(L('Магазин активирован — добро пожаловать в Sauda!', 'Дүкен белсендірілді — Sauda-ға қош келдіңіз!', 'Shop activated — welcome to Sauda!')); st.login = 0; return; } st.login = n; draw(true);
    if (n === 1) { clearTimeout(st.qrT); st.qrT = setTimeout(() => { if (cur().s === 'login' && st.login === 1) { st.login = 2; beep(); draw(true); } }, 1900); } },
  ticket(rid) { const r = SM.D.raffles.find(x => x.id === rid); if (SM.pts() < r.cost) { SM.toast(L('Не хватает баллов — нужно', 'Ұпай жетпейді — керегі', 'Not enough points — you need') + ' ' + r.cost, 'err'); return; } const n = SM.buyTicket(rid); SM.toast(L('Билет', 'Билет', 'Ticket') + ' №' + n + ' · ' + SM.tx(r.t) + ' · ' + L('удачи!', 'сәттілік!', 'good luck!'), 'ai'); },
  scanGo() { st.scan = st.scan || { items: [] }; st.scan.on = true; draw();
    const seq = ['p01', 'p06', 'p09', 'p13', 'p22', 'p30', 'p05', 'p18'];
    const step = () => { const sc = st.scan; if (!sc || !sc.on || cur().s !== 'scan') return; const pid = seq.find(x => !sc.items.some(i => i.pid === x) && SM.inStock(x));
      if (!pid) { sc.on = false; draw(); return; } const p = SM.prod(pid); sc.items.unshift({ pid, qty: p.offers[0].minQty * 5 }); sc.last = pid; beep(); draw(); sc.t = setTimeout(step, 950); };
    clearTimeout(st.scan.t); st.scan.t = setTimeout(step, 700); },
  scanStop() { if (st.scan) { st.scan.on = false; clearTimeout(st.scan.t); } if (cur().s === 'scan') draw(); },
  scanQ(pid, d) { const x = st.scan.items.find(i => i.pid === pid); x.qty = Math.max(0, x.qty + d); if (!x.qty) st.scan.items = st.scan.items.filter(i => i !== x); draw(); },
  scanAdd() { Shop.scanStop(); const n = st.scan.items.length; st.scan.items.forEach(x => SM.cart.add(x.pid, 'sm', x.qty, 'scan')); st.scan = null; SM.toast(n + ' ' + L('поз. со сканера в корзине', 'поз. сканерден себетте', 'scanned lines added to cart')); Shop.tab('cart'); },
  ent(id) { st.ent = id; draw(); },
  fav(id) { st.fav[id] = !st.fav[id]; SM.toast(st.fav[id] ? L('Добавлено в избранное', 'Таңдаулыларға қосылды', 'Added to favourites') : L('Убрано из избранного', 'Таңдаулылардан алынды', 'Removed from favourites')); draw(); },
  hsDot(el) { const w = el.firstElementChild ? el.firstElementChild.offsetWidth + 10 : 1; const i = Math.round(el.scrollLeft / w); const dots = el.parentNode.querySelectorAll('.sh-dots i'); dots.forEach((d, k) => d.classList.toggle('on', k === i)); },
  q(pid, dist, d) { const p = SM.prod(pid); const o = SM.offer(p, dist); const c = SM.cart.qty(pid, dist); let n = c + d; if (d > 0 && c === 0) n = Math.max(d, o.minQty); if (d < 0 && n < o.minQty) n = 0; SM.cart.set(pid, dist, n); if (d > 0 && c === 0) SM.toast(L('Добавлено в корзину', 'Себетке қосылды', 'Added to cart')); },
  cat(id, stay) { st.cat = id; if (stay) draw(); else Shop.tab('catalog'); },
  sort(s) { st.sort = s; draw(); },
  distF(d) { st.distF = d; st.sheet = null; draw(); },
  qs(v, set) { st.q = v; if (set) { draw(); } else { const r = root.querySelector('.m-body'); const pos = document.getElementById('shQ').selectionStart; draw(); const i = document.getElementById('shQ'); i.focus(); i.setSelectionRange(pos, pos); } },
  askAI() { const q = st.q; Shop.tab('chat'); Shop.say(q); },
  aiSearch() { st.stack = [{ s: 'home', p: {} }, { s: 'chat', p: {} }]; st.sheet = null; draw(true); },
  sheet(k, a) { st.sheet = { k, a }; draw(); },
  closeSheet() { st.sheet = null; draw(); },
  point(id) { st.point = id; st.sheet = null; draw(); SM.toast(L('Точка выбрана', 'Нүкте таңдалды', 'Store point selected')); },
  rate(i) { st.rated = i; draw(); },
  cbT() { st.useCb = !st.useCb; draw(); },
  claim(id) { const v = SM.claimMission(id); if (v) SM.toast(L('Бонус зачислен на кешбек-кошелёк', 'Бонус кешбэк әмиянына түсті', 'Bonus added to your cashback wallet') + ': +' + SM.money(v), 'ai'); },
  invite() { SM.invite(); SM.toast(L('Ссылка с кодом BEREKE-25 отправлена в WhatsApp', 'BEREKE-25 коды бар сілтеме WhatsApp-қа жіберілді', 'Link with code BEREKE-25 sent via WhatsApp')); },
  fTerm(d, t) { st.fTerm[d] = t; draw(); },
  fApply() { if (SM.S.factor.st !== 'none') return; SM.factorApply(() => { if (cur().s === 'factoring') draw(); SM.toast(L('Факторинг одобрен — лимит', 'Факторинг мақұлданды — лимит', 'Factoring approved — limit') + ' ' + SM.money(SM.FACT.limit)); }); draw(); },
  fRepay(id) { SM.factorRepay(id); SM.toast(L('Факторинг погашен через Kaspi', 'Факторинг Kaspi арқылы өтелді', 'Factoring repaid via Kaspi')); draw(); },
  demoFactorCart() { if (cur().s === 'login') st.stack = [{ s: 'home', p: {} }]; if (SM.cart.total() < SM.dist('sm').minOrder) { SM.cart.set('p01', 'sm', Math.max(30, SM.cart.qty('p01', 'sm'))); SM.cart.set('p06', 'sm', Math.max(40, SM.cart.qty('p06', 'sm'))); SM.cart.set('p09', 'sm', Math.max(20, SM.cart.qty('p09', 'sm'))); } if (SM.factorOn()) { st.pay.sm = 'factor'; st.fTerm.sm = 60; } Shop.tab('cart'); },
  demoCart() { if (cur().s === 'login') st.stack = [{ s: 'home', p: {} }]; if (SM.cart.total() < SM.dist('sm').minOrder) { SM.cart.set('p01', 'sm', Math.max(30, SM.cart.qty('p01', 'sm'))); SM.cart.set('p06', 'sm', Math.max(40, SM.cart.qty('p06', 'sm'))); SM.cart.set('p09', 'sm', Math.max(20, SM.cart.qty('p09', 'sm'))); } st.pay.sm = 'now'; Shop.tab('cart'); },
  demoClubCart() { if (cur().s === 'login') st.stack = [{ s: 'home', p: {} }]; if (SM.cart.total() < SM.dist('sm').minOrder) { SM.cart.set('p01', 'sm', Math.max(30, SM.cart.qty('p01', 'sm'))); SM.cart.set('p06', 'sm', Math.max(40, SM.cart.qty('p06', 'sm'))); SM.cart.set('p09', 'sm', Math.max(20, SM.cart.qty('p09', 'sm'))); } st.pay.sm = 'kaspi'; st.useCb = true; Shop.tab('cart'); },
  rateOpen(id) { st.rated = 0; Shop.sheet('rate', id); },
  rateSave(id) { SM.S.rates[id] = st.rated || 5; const o = SM.order(id); SM.log(me().name, SM.TL(() => L('оценил доставку', 'жеткізуді бағалады', 'rated delivery') + ` ${id}: ${SM.S.rates[id]}/5 → ${SM.nm(SM.dist(o.dist).name)}`), 'star'); st.sheet = null; SM.save(); SM.toast(L('Спасибо! Оценка учтена в рейтинге бренда', 'Рахмет! Баға бренд рейтингіне есептелді', 'Thanks! Your rating counts toward the brand rating')); },
  openOrder(id) { if (!id) return; st.sheet = null; st.stack = [{ s: 'orders', p: {} }, { s: 'order', p: { id } }]; draw(true); },
  receive(id) { SM.setStatus(id, 'delivered', 'shop'); st.rated = 0; st.sheet = { k: 'rate', a: id }; draw(); const o = SM.order(id); SM.toast(SM.isDefer(o.pay) ? L('Получение подтверждено — отсрочка пошла с сегодняшнего дня', 'Алғаныңыз расталды — мерзім бүгіннен басталды', 'Receipt confirmed — payment terms start today') : L('Получение подтверждено', 'Алғаныңыз расталды', 'Receipt confirmed')); },
  cancelOrder(id) { SM.setStatus(id, 'cancelled', 'shop'); SM.toast(L('Заказ отменён — лимит и бонусы вернулись', 'Тапсырыс жойылды — лимит пен бонустар қайтарылды', 'Order cancelled — limit and bonuses restored')); },
  claimT(id, t) { if (t === 'late') { Shop.claimP(id, t, null); return; } st.sheet = { k: 'problem2', a: { id, t } }; draw(); },
  claimP(id, t, pid) { const ds = SM.openDispute(id, t, pid); st.sheet = null; draw(); SM.toast(`${L('Претензия', 'Шағым', 'Claim')} ${ds.id} ${L('отправлена в Sauda — ответ в течение 24 часов', 'Sauda-ға жіберілді — жауап 24 сағат ішінде', 'sent to Sauda — reply within 24 hours')}`); },
  /* для сценария демо */
  demoChat() { if (cur().s === 'login') st.stack = [{ s: 'home', p: {} }]; const said = st.chat && st.chat.some(m => m.from === 'me'); Shop.tab('chat'); if (!said) Shop.say(L('Колу 30 блоков, воду Элма 40 и молоко 20', 'Кола 30 блок, Элма суы 40 және сүт 20', 'Cola 30 cases, Elma water 40 and milk 20')); },
  demoGo(s, id) { if (cur().s === 'login') st.stack = [{ s: 'home', p: {} }]; if (s === 'order') Shop.openOrder(id); else if (['home', 'catalog', 'cart', 'chat', 'profile', 'orders'].includes(s)) Shop.tab(s); else { st.stack = [{ s: 'home', p: {} }, { s, p: {} }]; st.sheet = null; draw(true); } },
  roT(pid) { st.roOff[pid] = !st.roOff[pid]; draw(); },
  roQ(pid, d) { st.ro[pid] = Math.max(1, (st.ro[pid] || 1) + d); draw(); },
  roAll() { st.roOff = {}; draw(); },
  roAdd() { const ro = SM.reorder().filter(r => !st.roOff[r.pid]); ro.forEach(r => SM.cart.add(r.pid, r.of.dist, st.ro[r.pid], 'reorder')); SM.toast(L('ИИ-дозаказ добавлен в корзину', 'ЖИ-тапсырыс себетке қосылды', 'AI reorder added to cart'), 'ai'); Shop.tab('cart'); },
  repeat(id) { const o = id ? SM.order(id) : (myOrders().find(x => x.status === 'delivered') || myOrders()[0]); o.items.forEach(i => SM.cart.add(i.pid, o.dist, i.qty, 'app')); SM.toast(L('Товары из заказа', 'Тапсырыс тауарлары', 'Items from') + ' ' + o.id + ' ' + L('в корзине', 'себетте', 'added')); Shop.tab('cart'); },
  pay(d, k) { if (k === 'factor' && !SM.factorOn()) { SM.toast(L('Сначала подключите факторинг — это займёт минуту', 'Алдымен факторингті қосыңыз — бір минут', 'Turn on factoring first — it takes a minute')); Shop.go('factoring'); return; }
    if (k === 'factor' && SM.factorLeft('s1') < SM.cart.byDist().find(g => g.dist === d).total) { SM.toast(L('Не хватает лимита факторинга', 'Факторинг лимиті жетпейді', 'Not enough factoring limit'), 'err'); return; }
    if (SM.isDefer(k) && limitLeft() < SM.cart.byDist().find(g => g.dist === d).total) { SM.toast(L('Не хватает лимита отсрочки — погасите долг', 'Кейінге қалдыру лимиті жетпейді — қарызды өтеңіз', 'Not enough deferral limit — pay off a debt'), 'err'); return; } st.pay[d] = k; draw(); },
  bonusT() { st.useBonus = !st.useBonus; draw(); },
  checkout() {
    const groups = SM.cart.byDist(); const ok = groups.filter(g => g.total >= SM.dist(g.dist).minOrder); const lack = groups.filter(g => !ok.includes(g));
    if (!ok.length) { SM.toast(L('Минимальный заказ', 'Ең аз тапсырыс', 'Minimum order') + ' ' + SM.money(SM.dist('sm').minOrder) + ' — ' + L('добавьте ещё', 'тағы қосыңыз', 'add') + ' ' + SM.money(SM.dist('sm').minOrder - lack[0].total), 'err'); return; }
    const deferSum = ok.filter(g => SM.isDefer(st.pay[g.dist] || 'now')).reduce((t, g) => t + g.total - bonusFor(g), 0);
    if (deferSum > limitLeft()) { SM.toast(L('Не хватает лимита отсрочки', 'Кейінге қалдыру лимиті жетпейді', 'Not enough deferral limit') + ': ' + SM.money(Math.max(0, limitLeft())) + ' — ' + L('выберите Kaspi или оплату при доставке', 'Kaspi немесе жеткізгенде төлеуді таңдаңыз', 'choose Kaspi or pay on delivery'), 'err'); return; }
    const fSum = ok.filter(g => st.pay[g.dist] === 'factor').reduce((t, g) => t + g.total - bonusFor(g), 0);
    if (fSum && fSum > SM.factorLeft('s1')) { SM.toast(L('Не хватает лимита факторинга', 'Факторинг лимиті жетпейді', 'Not enough factoring limit') + ': ' + SM.money(Math.max(0, SM.factorLeft('s1'))), 'err'); return; }
    const cbp = cbPlan(ok); let made = []; ok.forEach(g => { made = made.concat(SM.placeOrder(g.items, { pay: st.pay[g.dist] || 'now', src: g.items[0].src, bonus: { [g.dist]: bonusFor(g) }, cb: { [g.dist]: cbp[g.dist] || 0 }, fTerm: { [g.dist]: st.fTerm[g.dist] || 30 } })); });
    SM.S.cart = SM.S.cart.filter(x => lack.some(g => g.dist === x.dist)); SM.save(); st.lastMade = made.map(o => o.id); st.stack = [{ s: 'success', p: {} }]; draw(true);
    if (lack.length) setTimeout(() => SM.toast(lack.map(g => SM.nm(SM.dist(g.dist).name)).join(', ') + ': ' + L('не хватает до минимального заказа — оставили в корзине', 'ең аз тапсырысқа жетпейді — себетте қалдырдық', 'below minimum order — kept in your cart')), 400);
  },
  ordTab(t) { st.ordTab = t; draw(); },
  payCbT(id) { st.payCb = !st.payCb; st.sheet = { k: 'pay', a: id }; draw(); },
  payDebt(id) { const d = SM.debtsAll().find(x => x.id === id); const cbu = st.payCb ? SM.cbMax(SM.debtLeft(d)) : 0; st.sheet = null; SM.payDebt(id, 'kaspi', cbu); SM.toast(L('Оплачено через Kaspi. Счёт закрыт в 1С Sauda', 'Kaspi арқылы төленді. Шот Sauda 1С-інде жабылды', 'Paid via Kaspi. Invoice closed in Sauda 1C')); },
  prof(i) { if (i === 1) SM.setLang(SM.lang === 'ru' ? 'kk' : SM.lang === 'kk' ? 'en' : 'ru'); else if (i === 3) { st.login = 0; st.stack = [{ s: 'login', p: {} }]; draw(true); } else if (i === 0) SM.toast(L('12 электронных счёт-фактур за декабрь', 'Желтоқсандағы 12 электрондық шот-фактура', '12 e-invoices for December')); else Shop.tab('chat'); },
  /* чат */
  push(m) { st.chat.push(Object.assign({ t: tm() }, m)); },
  say(text) { if (!text || !text.trim()) return; if (!st.chat) st.chat = greet(); if (cur().s !== 'chat') Shop.tab('chat'); Shop.push({ from: 'me', html: esc(text) }); Shop.push({ typing: true }); draw(); setTimeout(() => { st.chat = st.chat.filter(m => !m.typing); Shop.push(Object.assign({ from: 'ai' }, aiReply(text))); if (cur().s === 'chat') draw(); }, 900); },
  send() { const i = document.getElementById('shIn'); if (!i) return; const v = i.value; i.value = ''; Shop.say(v); },
  micOrSend() { const i = document.getElementById('shIn'); if (i && i.value.trim()) { Shop.send(); return; } st.rec = 1; draw(); const tick = () => { if (!st.rec) return; st.rec++; if (st.rec > 3) { Shop.recStop(); return; } if (cur().s === 'chat') draw(); setTimeout(tick, 900); }; setTimeout(tick, 900); },
  recStop() { if (!st.rec) return; st.rec = false; const t = L('Колу 30 блоков, воду Элма 40 и молоко 20', 'Кола 30 блок, Элма суы 40 және сүт 20', 'Cola 30 cases, Elma water 40 and milk 20'); if (!st.chat) st.chat = greet(); Shop.push({ from: 'me', html: '«' + esc(t) + '»', voice: true }); Shop.push({ typing: true }); draw(); setTimeout(() => { st.chat = st.chat.filter(m => !m.typing); Shop.push(Object.assign({ from: 'ai' }, aiReply(t))); if (cur().s === 'chat') draw(); }, 1000); },
  chatAdd(id) { st.props[id].forEach(i => SM.cart.add(i.pid, i.dist, i.qty, 'chat')); st.props[id].done = L('Добавлено в корзину', 'Себетке қосылды', 'Added to cart'); SM.toast(L('ИИ добавил товары в корзину', 'ЖИ тауарларды себетке қосты', 'AI added items to the cart'), 'ai'); draw(); },
  chatOrder(id) { const g = {}; st.props[id].forEach(i => (g[i.dist] = g[i.dist] || []).push(Object.assign({ src: 'chat' }, i))); let made = [], kept = [];
    Object.keys(g).forEach(d => { const items = g[d]; const sum = items.reduce((t, i) => t + i.qty * i.price, 0);
      if (sum < SM.dist(d).minOrder) { items.forEach(i => SM.cart.add(i.pid, d, i.qty, 'chat')); kept.push(SM.nm(SM.dist(d).name) + ' — ' + L('ещё', 'тағы', 'add') + ' ' + SM.money(SM.dist(d).minOrder - sum)); return; }
      made = made.concat(SM.placeOrder(items, { pay: 'now', src: 'chat' })); });
    if (!made.length) { st.props[id].done = L('В корзине', 'Себетте', 'In cart'); Shop.push({ from: 'ai', html: `${L('Не набран минимальный заказ', 'Ең аз тапсырыс жиналмады', 'Minimum order not reached')}: ${kept.join('; ')}. ${L('Сложил всё в корзину — добавьте товар, и оформим.', 'Бәрін себетке салдым — тауар қосыңыз, рәсімдейміз.', 'I put everything in your cart — add a bit more and we’ll place it.')}` }); draw(); return; }
    if (kept.length) setTimeout(() => SM.toast(L('Ниже минимального заказа — оставил в корзине', 'Ең аз тапсырыстан төмен — себетте қалдырдым', 'Below the minimum order — kept in cart') + ': ' + kept.join('; ')), 600);
    st.props[id].done = L('Оформлено', 'Рәсімделді', 'Ordered') + ': ' + made.map(o => o.id).join(', '); Shop.push({ from: 'ai', html: `${L('Готово! Заказы', 'Дайын! Тапсырыстар', 'Done! Orders')} <b>${made.map(o => o.id).join(', ')}</b> ${L('оформлены, товар забронирован у производителя. Оплата при получении, привезём завтра до 13:00.', 'рәсімделді, тауар өндірушіде брондалды. Алғанда төлеу, ертең 13:00-ге дейін жеткіземіз.', 'placed, stock is reserved at the producer. Pay on delivery; we deliver tomorrow by 13:00.')}` }); draw(); },
  /* фото */
  phMode(m) { st.ph = { mode: m, stage: 'view' }; draw(); },
  shoot() { st.ph.stage = 'scan'; draw(); setTimeout(() => { st.ph.stage = 'done'; if (cur().s === 'photo') draw(true); }, 2200); },
  phAdd() { if (st.ph.mode === 'shelf') SHELF_RES.forEach(r => SM.cart.add(r.pid, SM.bestOffer(r.pid).dist, r.qty, 'photo')); else INV.forEach(r => SM.cart.add(r[0], SM.bestOffer(r[0]).dist, r[1], 'photo')); SM.toast(L('Позиции с фото добавлены в корзину', 'Фотодағы позициялар себетке қосылды', 'Items from the photo added to cart'), 'ai'); Shop.tab('cart'); }
};

SM.apps.shop = {
  mount(el) { root = el; el.innerHTML = `<div class="stage"><div class="phone"><div class="m-scr"><div class="m-sbar">${SB}</div><div class="m-body"></div><div class="m-tab"></div></div></div><aside class="m-index"></aside></div>`; draw(true); },
  render() { draw(); },
  onState() { if (root && root.querySelector('.m-scr')) draw(); },
  onStock() { if (root) root.querySelectorAll('[data-stk]').forEach(e => { e.textContent = SM.num(SM.stk(e.dataset.stk)); }); },
  reset() { st = init(); }
};
})();
