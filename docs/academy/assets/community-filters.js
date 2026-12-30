'use strict';
// If the header has partly scrolled away, a shorter result list must not push the filters down.
(() => {
  const controls = '.catalog-tabs, .catalog-search, #case-tabs, #case-topics, #terms, .filters, .years, .toolbar, #industry-list';
  function release() {
    if (window.scrollY > 0) return;
    document.body.style.removeProperty('min-height');
    window.removeEventListener('scroll', release);
  }
  function preserve(event) {
    if (window.scrollY <= 0 || !event.target.closest(controls)) return;
    document.body.style.minHeight = 'calc(100dvh + ' + Math.ceil(window.scrollY) + 'px)';
    window.addEventListener('scroll', release, {passive:true});
  }
  for (const event of ['click', 'input', 'change']) document.addEventListener(event, preserve, true);
})();
