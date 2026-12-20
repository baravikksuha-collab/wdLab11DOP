(() => {
const ON = { typewriter: true, tips: true, chat: true };
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const mk = (tag, cls, html = '', parent = document.body) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; parent.appendChild(e); return e; };
const st = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const pl = $('#preloader');
const whenReady = cb => {
  if (!pl || pl.classList.contains('is-done')) return cb();
  const o = new MutationObserver(() => { if (pl.classList.contains('is-done')) { o.disconnect(); cb(); } });
  o.observe(pl, { attributes: true, attributeFilter: ['class'] });
};

document.addEventListener('DOMContentLoaded', () => {

const tw = $('.title .reveal-line:nth-child(5)'), title = $('.title');
if (ON.typewriter && tw && title && !reduce) {
  const fits = w => { const old = tw.textContent; tw.textContent = w; const ok = tw.offsetWidth <= title.clientWidth; tw.textContent = old; return ok; };
  const words = ['продукты', 'интерфейсы', 'бренды', 'истории'].filter(fits);
  if (words.length > 1) (async () => {
    await wait(3600); let wi = 0;
    for (;;) {
      if (document.hidden) { await wait(1000); continue; }
      wi = (wi + 1) % words.length; tw.classList.add('xw-caret');
      while (tw.textContent.length > 1) { tw.textContent = tw.textContent.slice(0, -1); await wait(45); }
      tw.textContent = '\u200b';
      for (const ch of words[wi]) { tw.textContent = tw.textContent.replace('\u200b', '') + ch; await wait(75); }
      await wait(500); tw.classList.remove('xw-caret'); await wait(3200);
    }
  })();
}

if (ON.tips) {
  const TIPS = [
    'Хороший интерфейс похож на хороший свет: его не замечают, пока он не пропал.',
    'Два шрифта почти всегда лучше трёх. Третий нужен только тому, кто не решил, что хочет сказать.',
    'Пустое место — это не потерянное место. Это воздух, в котором читается главное.',
    'Если кнопку надо объяснять, её надо переделывать.',
    'Контраст важнее красоты: текст, который не прочитать, красивым не бывает.',
    'Золотое правило цвета: один главный, один акцентный, остальное — нейтральные.',
    'Сначала покажите человеку результат, потом рассказывайте, как вы к нему пришли.',
    'Анимация должна объяснять, а не развлекать. Если без неё понятнее — уберите.',
    'Проверяйте дизайн на телефоне раньше, чем на макете для ноутбука.',
    'Выравнивание — самый дешёвый способ выглядеть дорого.',
    'Длинные строки текста утомляют. Для чтения хватает 50–75 символов в строке.',
    'Иконка без подписи — загадка. Иконка с подписью — подсказка.',
    'Хороший заголовок можно прочитать за секунду и пересказать за две.',
    'Меньше выбора — быстрее решение. Три тарифа лучше семи.'
  ];
  whenReady(() => setTimeout(() => {
    const c = mk('aside', 'xt-card xt-tip', '<div class="xt-h"><span>СОВЕТ ДИЗАЙНЕРА</span><button class="xt-x" type="button" aria-label="Закрыть">×</button></div><p></p><button class="xt-more" type="button">Ещё совет ↻</button>');
    const p = c.querySelector('p'); let last = +st.get('xtLast');
    const next = () => { let n; do { n = Math.floor(Math.random() * TIPS.length); } while (n === last && TIPS.length > 1); last = n; st.set('xtLast', n); p.textContent = TIPS[n]; };
    addEventListener('scroll', () => { c.style.display = document.documentElement.scrollHeight - scrollY - innerHeight < 220 ? 'none' : ''; }, { passive: true });
    next(); c.querySelector('.xt-more').onclick = next; c.querySelector('.xt-x').onclick = () => c.remove();
    setTimeout(() => c.classList.add('xt-fade'), 16000); setTimeout(() => c.remove(), 17000);
  }, 1500));
}

const modal = $('#contact-modal'), form = $('#contactForm'), mc = modal && modal.querySelector('.modal-content'), status = $('#formStatus');
if (ON.chat && modal && form && mc && status) {
  mc.classList.add('xc-on');
  const chat = mk('div', 'xc', '<div class="xc-log" role="log" aria-live="polite"></div><div class="xc-chips"></div><div class="xc-row"><input class="xc-in" type="text" autocomplete="off" aria-label="Ваш ответ"><button type="button" class="xc-send" aria-label="Отправить">→</button></div>', mc);
  form.before(chat);
  const log = chat.querySelector('.xc-log'), chips = chat.querySelector('.xc-chips'), input = chat.querySelector('.xc-in'), send = chat.querySelector('.xc-send');
  const STEPS = [
    { k: 'name', q: 'Привет! Я помощник студии BOREALIS. Как вас зовут?', ph: 'Ваше имя' },
    { k: 'type', q: n => 'Приятно познакомиться, ' + n + '! Что задумали?', chips: ['Сайт-визитка', 'Интернет-магазин', 'Приложение', 'Брендинг', 'Оставить отзыв'], ph: 'Или напишите свой вариант' },
    { k: 'when', q: 'Когда хотите запуститься?', chips: ['Срочно, до месяца', '1–3 месяца', 'Пока присматриваюсь'], ph: 'Свой срок' },
    { k: 'contact', q: 'Как с вами связаться? Оставьте телефон или Telegram.', ph: '+375… или @ник', min: 3 },
    { k: 'note', q: 'Хотите что-то добавить? Можно пропустить.', chips: ['Пропустить'], ph: 'Пожелания или текст отзыва', opt: true }
  ];
  let i = 0, ans = {}, busy = false, waiting = false, token = 0;
  const bubble = (t, who) => { const b = mk('div', 'xc-b ' + who, '', log); b.textContent = t; log.scrollTop = log.scrollHeight; return b; };
  const typing = () => { const b = mk('div', 'xc-b bot xc-typing', '<i></i><i></i><i></i>', log); log.scrollTop = log.scrollHeight; return b; };
  const lock = v => { input.disabled = v; send.disabled = v; };
  const submit = () => { waiting = true; form.querySelector('.submit-btn').click(); };

  const ask = async () => {
    const my = token; busy = true; chips.innerHTML = ''; lock(true);
    const s = STEPS[i], t = typing(); await wait(reduce ? 0 : 650); t.remove(); if (my !== token) return;
    bubble(typeof s.q === 'function' ? s.q(ans.name) : s.q, 'bot');
    (s.chips || []).forEach(c => { const b = mk('button', 'xc-chip', c, chips); b.type = 'button'; b.onclick = () => answer(c); });
    input.placeholder = s.ph || ''; lock(false); busy = false; input.focus({ preventScroll: true });
  };
  const finish = async () => {
    const my = token; busy = true; chips.innerHTML = ''; lock(true);
    const t = typing(); await wait(reduce ? 0 : 600); t.remove(); if (my !== token) return;
    bubble('Спасибо! Отправляю заявку…', 'bot');
    form.elements['name'].value = ans.name; form.elements['contact'].value = ans.contact;
    form.elements['message'].value = [ans.type && 'Тема: ' + ans.type, ans.when && 'Запуск: ' + ans.when, ans.note && 'Сообщение: ' + ans.note].filter(Boolean).join('\n');
    submit();
  };
  const answer = raw => {
    const v = raw.trim(), s = STEPS[i]; if (busy) return;
    if (!v && !s.opt) return;
    if (s.min && v.length < s.min) { input.classList.add('xc-bad'); setTimeout(() => input.classList.remove('xc-bad'), 500); return; }
    ans[s.k] = s.opt && (!v || v === 'Пропустить') ? '' : v;
    bubble(v || 'Пропустить', 'me'); input.value = ''; i++;
    if (STEPS[i] && STEPS[i].k === 'when' && ans.type === 'Оставить отзыв') { ans.when = ''; i++; }
    i < STEPS.length ? ask() : finish();
  };
  send.onclick = () => answer(input.value);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); answer(input.value); } });

  new MutationObserver(() => {
    const t = status.textContent.trim(), ty = status.dataset.type; if (!waiting || !t) return;
    if (ty === 'ok') { waiting = false; bubble(t, 'bot'); }
    else if (ty === 'error') { waiting = false; bubble(t, 'bot'); const b = mk('button', 'xc-chip', 'Отправить ещё раз', chips); b.type = 'button'; b.onclick = () => { b.remove(); bubble('Пробую снова…', 'bot'); submit(); }; }
  }).observe(status, { childList: true, characterData: true, subtree: true, attributes: true });

  const reset = () => { token++; log.innerHTML = ''; chips.innerHTML = ''; i = 0; ans = {}; busy = false; waiting = false; lock(false); input.value = ''; };
  const sync = () => { if (location.hash === '#contact-modal') { if (!log.children.length) setTimeout(() => { if (!log.children.length && location.hash === '#contact-modal') ask(); }, 350); } else setTimeout(() => { if (location.hash !== '#contact-modal') reset(); }, 600); };
  addEventListener('hashchange', sync); sync();
}

const QA = [
  ['Сколько стоит сайт?', 'Сайт-визитка — от 300 €, интернет-магазин — от 900 €, приложение считаем индивидуально. Точную цену называю после брифа и до начала работы.'],
  ['Сколько занимает работа?', 'Визитка — 2–3 недели, интернет-магазин — 4–8 недель. Многое зависит от того, как быстро мы согласуем этапы и получим материалы.'],
  ['Что нужно от клиента?', 'Короткий бриф, логотип с цветами (если есть), тексты и фото. Если материалов нет — подскажу, как их подготовить.'],
  ['Как проходит работа?', 'Бриф, прототип, дизайн, вёрстка, запуск. После каждого этапа вы смотрите результат и даёте обратную связь.'],
  ['Можно ли вносить правки?', 'Да, два круга правок на каждом этапе уже входят в стоимость. Дополнительные согласуем отдельно.'],
  ['Что будет после запуска?', '30 дней бесплатной поддержки: исправим ошибки и подскажем, как работать с сайтом. Дальше — по договорённости.']
];
document.querySelectorAll('[data-chat]').forEach(root => {
  const log = root.querySelector('.tg-log'), quick = root.querySelector('.tg-quick'); let busy = false; const used = new Set();
  const tm = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const add = (who, html = '') => { const m = document.createElement('div'); m.className = 'tg-m ' + who; m.innerHTML = `<span class="tg-txt">${html}</span><em>${tm()}${who === 'me' ? ' ✓✓' : ''}</em>`; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
  const typeInto = async (m, text) => { const t = m.querySelector('.tg-txt'); if (reduce) { t.textContent = text; return; } for (let n = 2; n <= text.length + 1; n += 2) { t.textContent = text.slice(0, n); log.scrollTop = log.scrollHeight; await wait(18); } t.textContent = text; };
  QA.forEach(([q, a], k) => {
    const b = mk('button', 'tg-q', q, quick); b.type = 'button';
    b.addEventListener('click', async () => {
      if (busy || used.has(k)) return; busy = true; used.add(k); b.classList.add('is-used'); b.disabled = true;
      add('me').querySelector('.tg-txt').textContent = q; await wait(reduce ? 0 : 450);
      const d = add('bot', '<b class="tg-dots"><i></i><i></i><i></i></b>'); await wait(reduce ? 0 : 900);
      d.querySelector('.tg-txt').textContent = ''; await typeInto(d, a);
      if (used.size === QA.length) { await wait(500); add('bot', 'Остались вопросы? <a href="#contact-modal">Напишите студии</a>'); }
      busy = false;
    });
  });
  add('bot', 'Привет! Я студия BOREALIS. Выберите вопрос, и я отвечу.');
});

const ba = $('#ba');
if (ba) {
  const h = ba.querySelector('.ba-handle'); let drag = false, busy = false;
  const set = p => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); h.setAttribute('aria-valuenow', Math.round(p)); };
  const at = e => { const r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  set(50);
  ba.addEventListener('pointerdown', e => { drag = true; busy = true; ba.setPointerCapture(e.pointerId); at(e); });
  ba.addEventListener('pointermove', e => { if (drag) at(e); });
  ['pointerup', 'pointercancel'].forEach(t => ba.addEventListener(t, () => { drag = false; }));
  h.addEventListener('keydown', e => { const v = +h.getAttribute('aria-valuenow'); if (e.key === 'ArrowLeft') set(v - 5); if (e.key === 'ArrowRight') set(v + 5); });
  if (!reduce) new IntersectionObserver((en, o) => { if (!en[0].isIntersecting) return; o.disconnect(); const t0 = performance.now();
    const tick = t => { if (busy) return; const k = (t - t0) / 1800; if (k >= 1) return set(50); set(50 + 28 * Math.sin(k * Math.PI * 2) * (1 - k * .3)); requestAnimationFrame(tick); };
    requestAnimationFrame(tick); }, { threshold: .6 }).observe(ba);
}

});
})();