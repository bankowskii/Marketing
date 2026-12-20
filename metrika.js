/* Portfolio analytics: load the official tag only after an affirmative choice. */
(() => {
  'use strict';
  const id = Number(document.currentScript?.dataset.counter);
  if (!Number.isSafeInteger(id) || id <= 0 ||
      location.hostname !== 'bankowskii.github.io' ||
      !/^\/Marketing\/(?:index\.html)?$/.test(location.pathname) ||
      document.querySelector('#ab-analytics')) return;

  const key = 'ab-marketing-analytics';
  const version = '2026-12-20';
  const ttl = 180 * 86400000;
  let memory = null, expiryTimer, deadline = 0;
  const reader = document.getElementById('reader');
  const footer = document.querySelector('.endBar');
  const title = document.getElementById('caseTitle');
  if (!reader || !footer || !title) return;
  const cases = new Set([...reader.querySelectorAll('.chapter[id]')].map(section => section.id));
  cases.add('design');
  cases.delete('contact');
  const who = document.querySelector('#contacts .contactLinks a[href^="https://t.me/"]')?.href;
  const base = location.origin + location.pathname;
  const landing = new URL(base);
  const query = new URLSearchParams(location.search);
  for (const k of ['utm_source','utm_medium','utm_campaign','utm_content']) {
    const v = query.get(k);
    if (v && /^[a-z0-9_-]{1,64}$/i.test(v) && !/\d{7}/.test(v)) landing.searchParams.set(k, v);
  }

  let running = false, current = '', seen = '', previous = '', lastCase = '';
  const panel = document.createElement('section');
  panel.id = 'ab-analytics';
  panel.setAttribute('aria-label', 'Настройки аналитики');
  panel.setAttribute('role', 'region');
  panel.innerHTML = '<p>Разрешить аналитику?</p>' +
    '<p>Яндекс Метрика использует cookie, IP-адрес и данные браузера, чтобы подсчитать визиты, открытия кейсов и нажатия на контакты. Решение действует 180 дней. Его можно изменить внизу страницы.</p>' +
    '<p><a href="consent.html" target="_blank" rel="noopener noreferrer">Согласие на обработку данных</a> · <a href="privacy.html" target="_blank" rel="noopener noreferrer">Политика</a></p>' +
    '<div><button type="button" value="yes">Разрешить</button><button type="button" value="no">Отказаться</button></div>';
  const styles = document.createElement('style');
  styles.textContent = [
    '#ab-analytics{position:fixed;inset:auto 16px max(16px,env(safe-area-inset-bottom)) auto;box-sizing:border-box;width:min(420px,calc(100vw - 32px));max-height:70vh;overflow:auto;z-index:2147483645;background:#f6f3eb;color:#171719;padding:20px;border:1px solid #171719;box-shadow:0 6px 22px #16181e24;font:500 14px/1.5 Montserrat,Arial,sans-serif;text-align:left}',
    '#ab-analytics[hidden]{display:none!important}',
    '#ab-analytics p{font:inherit;margin:0 0 15px;color:inherit}',
    '#ab-analytics p:first-child{font:22px/1.2 Georgia,serif}',
    '#ab-analytics a{font:inherit;text-decoration:underline;color:#2148d0}',
    '#ab-analytics div{display:flex;flex-wrap:wrap;gap:8px}',
    '#ab-analytics button{cursor:pointer;min-height:44px;background:transparent;color:#171719;font:600 14px Montserrat,Arial,sans-serif;border:1px solid currentColor;padding:9px 14px;flex:1}',
    '#ab-analytics button:hover,#ab-analytics button:focus-visible{background:#315bff;color:white}',
    '#ab-change-analytics{font:500 14px Montserrat,Arial,sans-serif;color:#fff;text-decoration:underline;background:none;border:0;padding:6px;cursor:pointer}',
    '@media print{#ab-analytics,#ab-change-analytics{display:none!important}}'
  ].join('\n');
  document.head.append(styles);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.id = 'ab-change-analytics';
  settings.textContent = 'Настройки cookie';
  settings.setAttribute('aria-controls', panel.id);
  footer.append(settings);

  function choice() {
    let value = memory;
    try {
      const raw = localStorage.getItem(key);
      if (!memory && raw !== null) value = JSON.parse(raw);
    } catch {}
    if (value?.version !== version || !Number.isSafeInteger(value.at) ||
        value.at > Date.now() || Date.now() - value.at >= ttl) return null;
    deadline = value.at + ttl;
    return ['yes','no'].includes(value.result) ? value.result : null;
  }
  function stop() {
    running = false;
    clearTimeout(expiryTimer);
    location.reload();
  }
  function verify() {
    if (!running) return;
    if (choice() !== 'yes') { stop(); return; }
    clearTimeout(expiryTimer);
    expiryTimer = setTimeout(verify, Math.min(2147000000, Math.max(10, deadline - Date.now())));
  }
  function place() {
    const host = reader.open ? reader : document.body;
    if (panel.parentNode !== host) host.append(panel);
  }
  function goal(name, data) {
    if (!running) return;
    // The event report is available independently of goal registration.
    const project = name === 'case_open' ? current : (lastCase || 'none');
    window.ym(id, 'params', { portfolio_events: { [name]: project } });
    window.ym(id, 'reachGoal', name, data);
  }
  function refresh() {
    place();
    if (!running || document.visibilityState === 'hidden') return;
    const hash = location.hash.slice(1);
    const item = reader.open && cases.has(hash) ? hash : '';
    if (seen && current === item) return;
    current = item;
    seen = (previous ? base : landing.href) + (item ? '#' + item : '');
    const opts = { title: item ? 'Кейс · ' + item : 'Портфолио' };
    if (previous) opts.referer = previous;
    window.ym(id, 'hit', seen, opts);
    previous = seen;
    if (item) {
      lastCase = item;
      goal('case_open', { portfolio_case: item });
    }
  }
  function start() {
    if (running) return;
    running = true;
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=' + id, 'ym');

    window.ym(id, 'init', {ssr:true, defer:true, accurateTrackBounce:true, url:landing.href,
      trackHash:false, trackLinks:false, clickmap:false, webvisor:false, sendTitle:false,
      disableYtm:true, ecommerce:false, params:{ analytics_consent:version }});
    verify();
    refresh();
  }
  function decide(value) {
    const allow = value === 'yes';
    panel.hidden = true;
    if (allow && running && choice() === 'yes') return;
    const record = { version, result:allow ? 'yes' : 'no', at:Date.now() };
    try { localStorage.setItem(key, JSON.stringify(record)); memory = null; }
    catch { memory = record; }
    if (allow) start();
    else if (running) stop();
  }
  settings.onclick = () => {
    const active = choice();
    panel.querySelector('p').textContent = active === 'yes' ? 'Аналитика разрешена' : active === 'no' ? 'Аналитика отключена' : 'Разрешить аналитику?';
    panel.querySelector('[value="no"]').textContent = active === 'yes' ? 'Отозвать согласие' : 'Отказаться';
    panel.querySelector('[value="yes"]').textContent = active === 'yes' ? 'Оставить' : 'Разрешить';
    panel.hidden = false;
    panel.querySelector('button').focus();
  };
  for (const button of panel.querySelectorAll('button')) button.onclick = () => decide(button.value);
  const observer = new MutationObserver(refresh);
  observer.observe(reader, { attributes:true, attributeFilter:['open'] });
  observer.observe(title, { childList:true });
  document.addEventListener('visibilitychange', () => { verify(); refresh(); });
  window.addEventListener('pageshow', verify);
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) {
      memory = null;
      if (running && choice() !== 'yes') stop();
      else if (!running && choice() === 'yes') { panel.hidden = true; start(); }
      else panel.hidden = choice() === 'no';
    }
  });
  document.addEventListener('click', e => {
    if (!running || e.button !== 0 || !e.isTrusted) return;
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    if (a.matches('.headerCTA[href="#contacts"]')) { goal('contacts_open', { prior_case: lastCase || 'none' }); return; }
    if (!a.closest('#contacts, #contact, .endBar, .headerContact')) return;
    const channel = a.protocol === 'tel:' ? 'phone' : a.protocol === 'mailto:' ? 'email' :
      who && a.href === who ? 'telegram' : '';
    if (channel) goal('contact_' + channel, { portfolio_case: current || 'home', prior_case: lastCase || 'none' });
  }, true);
  const initial = choice();
  panel.hidden = initial === 'yes' || initial === 'no';
  place();
  if (initial === 'yes') start();
})();
