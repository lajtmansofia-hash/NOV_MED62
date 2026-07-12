(function () {
  'use strict';

  function setPosition(root, afterWrap, handle, pct) {
    var pos = Math.max(4, Math.min(96, pct));
    afterWrap.style.width = pos + '%';
    handle.style.left = pos + '%';
    root.setAttribute('aria-valuenow', String(Math.round(pos)));
  }

  function initSlider(root) {
    var afterWrap = root.querySelector('.ba-slider__after-wrap');
    var handle = root.querySelector('.ba-slider__handle');
    if (!afterWrap || !handle) return;

    var dragging = false;

    function updateFromClientX(clientX) {
      var rect = root.getBoundingClientRect();
      if (!rect.width) return;
      setPosition(root, afterWrap, handle, ((clientX - rect.left) / rect.width) * 100);
    }

    root.addEventListener('pointerdown', function (e) {
      dragging = true;
      root.classList.add('is-dragging');
      root.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    root.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    function endDrag() {
      dragging = false;
      root.classList.remove('is-dragging');
    }

    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    root.addEventListener('keydown', function (e) {
      var current = parseFloat(root.getAttribute('aria-valuenow') || '50');
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPosition(root, afterWrap, handle, current - 4);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPosition(root, afterWrap, handle, current + 4);
      }
    });

    setPosition(root, afterWrap, handle, 50);
  }

  function initBeforeAfter() {
    document.querySelectorAll('[data-ba-slider]').forEach(initSlider);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBeforeAfter);
  } else {
    initBeforeAfter();
  }
})();
