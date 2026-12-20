(() => {
  const el = document.getElementById('worksCarousel');
  if (!el || !window.bootstrap) return;
  const items = [...el.querySelectorAll('.carousel-item')];
  const $ = id => document.getElementById(id);

  const car = new bootstrap.Carousel(el, { interval: false, ride: false, wrap: true });

  // счётчик
  el.addEventListener('slide.bs.carousel', e => { $('cNow').textContent = String(e.to + 1).padStart(2, '0'); });

  // эффект перехода
  document.querySelectorAll('input[name=fx]').forEach(r =>
    r.addEventListener('change', () => el.classList.toggle('carousel-fade', $('fxFade').checked)));

  // уведомление
  const toast = msg => {
    $('pfToastText').textContent = msg;
    bootstrap.Toast.getOrCreateInstance($('pfToast')).show();
  };

  // выпадающий список
  document.querySelectorAll('[data-slide]').forEach(b => b.addEventListener('click', () => {
    car.to(+b.dataset.slide);
    $('jumpBtn').textContent = b.textContent.trim();
  }));

  // копирование ссылки
  $('copyBtn').addEventListener('click', async () => {
    const it = items.find(i => i.classList.contains('active'));
    const url = it && it.dataset.url;
    if (!url) return toast('Для этой работы ссылка пока не добавлена');
    try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована: ' + it.dataset.title); }
    catch (e) { toast('Не удалось скопировать, откройте работу и возьмите адрес из строки браузера'); }
  });

  // подсказки
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(t => new bootstrap.Tooltip(t));
})();
