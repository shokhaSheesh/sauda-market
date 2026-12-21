/* Sauda Market — переключатель приложений и языка */
(function () {
const SM = window.SM, root = document.getElementById('app');
const qs = new URLSearchParams(location.search);
let cur = qs.get('app') || localStorage.getItem('sauda.app') || 'shop';
const APPS = {
  shop:  () => SM.L('Приложение клиента', 'Клиент қосымшасы', 'Client app'),
  agent: () => SM.L('Агент и доставщик', 'Агент және курьер', 'Agent & courier'),
  admin: () => SM.L('Админка и склад', 'Әкімші және қойма', 'Admin & warehouse')
};
const ICON = { shop: 'phone', agent: 'route', admin: 'shield' };
if (!APPS[cur]) cur = cur === 'dist' ? 'agent' : 'shop';
function chrome() {
  document.querySelectorAll('#appSeg button').forEach(b => { b.innerHTML = SM.ic(ICON[b.dataset.app], 16) + '<span class="t" style="margin-left:7px">' + APPS[b.dataset.app]() + '</span>'; b.title = APPS[b.dataset.app](); b.setAttribute('aria-label', APPS[b.dataset.app]()); b.classList.toggle('on', b.dataset.app === cur); });
  document.querySelectorAll('#langSeg button').forEach(b => b.classList.toggle('on', b.dataset.l === SM.lang));
  document.getElementById('tagline').textContent = SM.L('B2B-маркетплейс · Казахстан', 'B2B-маркетплейс · Қазақстан', 'B2B marketplace · Kazakhstan');
  document.getElementById('protoTag').textContent = SM.L('ПРОТОТИП', 'ПРОТОТИП', 'PROTOTYPE');
  const r = document.getElementById('resetBtn');
  r.innerHTML = SM.ic('refresh', 14) + SM.L('Сбросить демо', 'Демоны қалпына келтіру', 'Reset demo');
  r.title = r.getAttribute('aria-label') ? r.title : ''; r.setAttribute('aria-label', SM.L('Сбросить демо', 'Демоны қалпына келтіру', 'Reset demo')); r.title = SM.L('Сбросить демо', 'Демоны қалпына келтіру', 'Reset demo');
  document.documentElement.lang = SM.lang;
}
document.getElementById('chromeLogo').insertAdjacentHTML('afterbegin', SM.logo(36));
function mount() {
  chrome(); document.body.dataset.app = cur;
  const a = SM.apps[cur];
  root.innerHTML = '';
  if (a && a.mount) a.mount(root);
  else root.innerHTML = `<div class="empty" style="padding:120px">${SM.ic('box', 40)}<div>${APPS[cur]()} — ${SM.L('модуль загружается', 'модуль жүктелуде', 'module is loading')}</div></div>`;
}
document.getElementById('appSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.app; localStorage.setItem('sauda.app', cur); SM.closeModal(); SM.closeDrawer(); mount(); };
document.getElementById('langSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; SM.setLang(b.dataset.l); };
document.getElementById('resetBtn').onclick = () => { SM.reset(); Object.values(SM.apps).forEach(a => a.reset && a.reset()); mount(); SM.toast(SM.L('Демо-данные сброшены', 'Демо-деректер қалпына келтірілді', 'Demo data reset')); };
SM.on('lang', () => { chrome(); const a = SM.apps[cur]; if (a && a.render) a.render(); else mount(); });
SM.on('state', () => { const a = SM.apps[cur]; if (a && a.onState) a.onState(); });
SM.on('stock', () => { const a = SM.apps[cur]; if (a && a.onStock) a.onStock(); });
SM.goApp = (id) => { if (id === 'dist') id = 'agent'; cur = id; localStorage.setItem('sauda.app', cur); mount(); };
mount();
})();
