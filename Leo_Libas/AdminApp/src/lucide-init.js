(function () {
  'use strict';

  function renderLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderLucideIcons();
  });

  window.addEventListener('load', function () {
    renderLucideIcons();
  });

  var renderTimeout;

  var observer = new MutationObserver(function (mutations) {
    var hasNewIcons = mutations.some(function (mutation) {
      return Array.from(mutation.addedNodes).some(function (node) {
        if (node.nodeType !== 1 || node.tagName.toLowerCase() === 'svg') {
          return false;
        }

        return node.hasAttribute('data-lucide') || node.querySelector('[data-lucide]') !== null;
      });
    });

    if (!hasNewIcons) {
      return;
    }

    clearTimeout(renderTimeout);

    renderTimeout = setTimeout(function () {
      renderLucideIcons();
    }, 50);
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  window.renderLucideIcons = renderLucideIcons;

})();