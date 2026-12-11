(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Лента «как это выглядит на практике»: шаги подсвечиваются по очереди.
     Смена шага — по окончании анимации линии; пауза при наведении и фокусе. */
  var steps = document.getElementById('steps');
  if (steps && !reduce) {
    var items = Array.prototype.slice.call(steps.querySelectorAll('.step'));
    var show = function (i) { items.forEach(function (s, k) { s.classList.toggle('on', k === i); }); };
    var restart = function (k) { var s = items[k]; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); };
    items.forEach(function (s, k) {
      s.addEventListener('animationend', function () { show((k + 1) % items.length); });
      s.addEventListener('mouseenter', function () { show(k); steps.classList.add('paused'); });
      s.addEventListener('focus', function () { show(k); steps.classList.add('paused'); });
      s.addEventListener('mouseleave', function () { steps.classList.remove('paused'); restart(k); });
      s.addEventListener('blur', function () { steps.classList.remove('paused'); });
    });
    if ('IntersectionObserver' in window) {
      var started = false;
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting && !started) { started = true; show(0); o.disconnect(); }
      }, { threshold: 0.4 }).observe(steps);
    } else { show(0); }
  }

  /* Появление блоков при скролле */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
})();
