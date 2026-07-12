/**
 * TextType — эффект печати для заголовков (vanilla JS, без React)
 */
(function () {
  'use strict';

  function TextType(element, options) {
    this.el = element;
    this.text = options.text || element.getAttribute('data-text-full') || element.textContent.trim();
    this.typingSpeed = options.typingSpeed || 42;
    this.initialDelay = options.initialDelay || 0;
    this.showCursor = options.showCursor !== false;
    this.cursorCharacter = options.cursorCharacter || '|';
    this.startOnVisible = options.startOnVisible !== false;
    this.variableSpeed = options.variableSpeed || null;
    this.onComplete = options.onComplete || null;

    this.charIndex = 0;
    this.started = false;
    this.done = false;
    this.contentEl = null;
    this.cursorEl = null;
    this.timer = null;

    this._build();
    this._bind();
  }

  TextType.prototype._build = function () {
    var fullText = this.text;
    var reservedHeight = this.el.offsetHeight;

    this.el.textContent = '';
    this.el.classList.add('text-type');
    this.el.setAttribute('data-text-full', fullText);
    this.el.setAttribute('aria-label', fullText);

    if (reservedHeight > 0) {
      this.el.style.minHeight = reservedHeight + 'px';
    }

    this.contentEl = document.createElement('span');
    this.contentEl.className = 'text-type__content';
    this.contentEl.setAttribute('aria-hidden', 'true');
    this.el.appendChild(this.contentEl);

    if (this.showCursor) {
      this.cursorEl = document.createElement('span');
      this.cursorEl.className = 'text-type__cursor';
      this.cursorEl.setAttribute('aria-hidden', 'true');
      this.cursorEl.textContent = this.cursorCharacter;
      this.el.appendChild(this.cursorEl);
    }
  };

  TextType.prototype._getDelay = function () {
    if (!this.variableSpeed) return this.typingSpeed;
    var min = this.variableSpeed.min;
    var max = this.variableSpeed.max;
    return Math.random() * (max - min) + min;
  };

  TextType.prototype._typeNext = function () {
    var self = this;

    if (this.done) return;

    if (this.charIndex < this.text.length) {
      this.contentEl.textContent += this.text.charAt(this.charIndex);
      this.charIndex += 1;
      this.timer = window.setTimeout(function () {
        self._typeNext();
      }, this._getDelay());
      return;
    }

    this.done = true;
    this.el.classList.add('text-type--done');
    this.el.classList.remove('text-type--active');
    if (this.onComplete) this.onComplete(this.text);
  };

  TextType.prototype.start = function () {
    if (this.started || this.done) return;
    this.started = true;
    this.el.classList.add('text-type--active');
    var self = this;

    this.timer = window.setTimeout(function () {
      self._typeNext();
    }, this.initialDelay);
  };

  TextType.prototype._bind = function () {
    var self = this;

    if (!this.startOnVisible) {
      this.start();
      return;
    }

    if (!('IntersectionObserver' in window)) {
      this.start();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          self.start();
          observer.disconnect();
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
    );

    observer.observe(this.el);
  };

  TextType.prototype.destroy = function () {
    if (this.timer) window.clearTimeout(this.timer);
  };

  function initTextTypeHeadings() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var headings = document.querySelectorAll(
      '.section > .container > h2, .support__grid > div > h2'
    );

    headings.forEach(function (heading, index) {
      if (heading.classList.contains('text-type')) return;
      if (heading.hasAttribute('data-no-text-type')) return;

      heading.classList.remove('reveal');

      var customSpeed = parseInt(heading.getAttribute('data-typing-speed'), 10);

      new TextType(heading, {
        typingSpeed: customSpeed || 36,
        initialDelay: index === 0 ? 320 : 120,
        startOnVisible: heading.getAttribute('data-typing-start') !== 'immediate',
        showCursor: heading.getAttribute('data-typing-cursor') !== 'false',
        cursorCharacter: heading.getAttribute('data-typing-cursor-char') || '|',
        variableSpeed: { min: 28, max: 52 }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTextTypeHeadings);
  } else {
    initTextTypeHeadings();
  }
})();
