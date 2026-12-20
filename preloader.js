// Заставка при открытии страницы (для страниц, где не подключён script.js)
(() => {
  const pre = document.getElementById('preloader');
  if (!pre) return;
  const bar = document.getElementById('progress');
  let p = 0;
  document.body.style.overflow = 'hidden';
  const t = setInterval(() => {
    p += Math.random() * 6 + 13;
    if (p >= 100) {
      p = 100; clearInterval(t);
      setTimeout(() => {
        pre.classList.add('is-flash');
        setTimeout(() => { pre.classList.add('is-done'); document.body.style.overflow = ''; }, 100);
      }, 60);
    }
    if (bar) bar.style.width = p + '%';
  }, 100);
})();
