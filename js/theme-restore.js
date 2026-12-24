/* Re-sync the theme when the browser restores a page from its back/forward
   cache: page scripts do not run again then, so a theme changed on another
   page would be ignored. Clicking the toggle reuses each page's own logic. */
(function () {
  'use strict';
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    var saved = null;
    try { saved = localStorage.getItem('insights-theme'); } catch (_) { return; }
    if (saved !== 'light' && saved !== 'dark') return;
    var current = document.documentElement.getAttribute('data-theme') || 'dark';
    var button = document.querySelector('.theme-toggle');
    if (button && saved !== current) button.click();
  });
})();
