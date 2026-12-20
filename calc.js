// Калькулятор проекта на jQuery + jQuery UI (slider)
$(function () {
  var $app = $('#calc-app');
  if (!$app.length) return;

  var TYPES = {
    site: { name: 'Сайт-визитка', base: 300,  inc: 5,  extra: 25, term: [2, 3],   unit: 'Страниц',  hint: 'В базу входят 5 страниц, каждая следующая +25 €' },
    shop: { name: 'Интернет-магазин', base: 900,  inc: 10, extra: 35, term: [4, 8],   unit: 'Страниц',  hint: 'В базу входят 10 страниц, каждая следующая +35 €' },
    app:  { name: 'Приложение', base: 2500, inc: 8,  extra: 90, term: [8, 16],  unit: 'Экранов',  hint: 'Ориентир: цену приложения считаем индивидуально. В базу входят 8 экранов, каждый следующий +90 €' }
  };
  var RUSH = 0.3;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $price = $('#calc-price'), $term = $('#calc-term'), $list = $('#calc-list');
  var $val = $('#calc-pages-val'), $hint = $('#calc-pages-hint'), $label = $('#calc-pages-label');
  var shown = { v: +$price.text() };

  var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
  var weeks = function (n) {
    var m = n % 10, h = n % 100;
    return (m === 1 && h !== 11) ? 'неделя' : (m >= 2 && m <= 4 && (h < 12 || h > 14)) ? 'недели' : 'недель';
  };
  var type = function () { return $app.find('input[name=ctype]:checked').val(); };

  var $slider = $('#calc-pages').slider({
    range: 'min', min: 1, max: 30, value: 5, step: 1,
    slide: function (e, ui) { $val.text(ui.value); calc(ui.value); },
    change: function (e, ui) { $val.text(ui.value); calc(ui.value); }
  });
  $slider.find('.ui-slider-handle').attr({ role: 'slider', 'aria-labelledby': 'calc-pages-label' });

  function calc(pages) {
    var t = TYPES[type()];
    pages = pages || $slider.slider('value');
    var rows = [[t.name, t.base]];
    var extraPages = Math.max(0, pages - t.inc);
    if (extraPages) rows.push(['Ещё ' + extraPages + (t.unit === 'Экранов' ? ' экр.' : ' стр.'), extraPages * t.extra]);

    var wk = 0;
    $app.find('.calc-controls fieldset input[type=checkbox]:checked').each(function () {
      var $c = $(this);
      if ($c.closest('label').is(':hidden')) return;
      rows.push([$c.data('label'), +$c.data('price')]);
      wk += +$c.data('weeks') || 0;
    });

    var sum = rows.reduce(function (a, r) { return a + r[1]; }, 0);
    var lo = t.term[0] + wk + Math.floor(extraPages / 10), hi = t.term[1] + wk + Math.ceil(extraPages / 10);

    if ($('#calc-rush').is(':checked')) {
      var rush = Math.round(sum * RUSH);
      rows.push(['Срочность', rush]); sum += rush;
      lo = Math.max(1, Math.round(lo * 0.7)); hi = Math.max(lo, Math.round(hi * 0.7));
    }

    // список строк
    $list.empty();
    $.each(rows, function (i, r) {
      var $li = $('<li>').append($('<span>').text(r[0]), $('<b>').text((i && r[1] >= 0 ? '+' : '') + fmt(r[1]) + '\u00a0€'));
      $list.append($li);
      if (!reduce && i > 0) $li.hide().fadeIn(220);
    });

    // срок
    $term.text((lo === hi ? lo : lo + '–' + hi) + ' ' + weeks(hi));

    // цена с анимацией
    var $o = $(shown);
    $o.stop(true);
    if (reduce) { shown.v = sum; $price.text(fmt(sum)); }
    else $o.animate({ v: sum }, { duration: 500, easing: 'swing', step: function (n) { $price.text(fmt(n)); }, complete: function () { $price.text(fmt(sum)); } });
  }

  function syncType() {
    var key = type(), t = TYPES[key];
    $label.text(t.unit);
    $hint.text(t.hint);
    $slider.slider('option', 'value', t.inc);   // вызовет пересчёт
    $app.find('[data-only]').each(function () {
      var show = $(this).data('only').split(' ').indexOf(key) > -1;
      $(this).toggle(show);
      if (!show) $(this).find('input').prop('checked', false);
    });
    calc(t.inc);
  }

  $app.on('change', 'input[name=ctype]', syncType);
  $app.on('change', 'input[type=checkbox]', function () { calc(); });
  syncType();
});
