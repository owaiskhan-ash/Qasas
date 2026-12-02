/* Qasas, web.
 *
 * Everything here is optional. With scripting off, the page is fully readable:
 * reveals stay visible, the first hero frame is shown, and the player keeps its
 * opening scene. Nothing here is needed to reach the download or the policies.
 *
 * Motion rules, taken from the app:
 *   slow fades, long crossfades, at most a few pixels of drift
 *   nothing bounces, nothing spins, nothing flashes
 *   prefers-reduced-motion turns all of it off
 */

(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ── current year, so the footer does not go stale ───────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── scroll reveals ──────────────────────────────────────────────────── */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduced) {
    var seen = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          seen.unobserve(e.target);
        });
      },
      // threshold 0, not 0.08.
      //
      // The three night grids are thousands of pixels tall. Eight percent of
      // a grid that size is more than the viewport can ever show at once, so
      // it never crossed the threshold, never got .in, and stayed at opacity
      // 0. Scrolling past it looked like the page had ended.
      { rootMargin: '0px 0px -12% 0px', threshold: 0 },
    );
    reveals.forEach(function (el) { seen.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ── the nav settles once you leave the hero ─────────────────────────── */
  var nav = document.getElementById('nav');
  if (nav && document.querySelector('.hero')) {
    var onScroll = function () {
      nav.classList.toggle('settled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── a very slight parallax on the hero art ──────────────────────────── */
  var heroArt = document.querySelector('.hero-art');
  if (heroArt && !reduced) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      var y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      heroArt.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(2) + 'px,0)';
    };
    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(drift);
      },
      { passive: true },
    );
  }

  /*
   * On a phone the hero reel is three full bleed images crossfading behind
   * text. If the connection is metered or the user has asked to save data,
   * the first frame is enough: still the art, just not animated.
   */
  var conn =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var savingData = !!(conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));

  /* ── the hero reel: 6.4s hold, 1.8s crossfade ────────────────────────── */
  function reel(container, hold) {
    if (!container) return;
    var frames = Array.prototype.slice.call(container.querySelectorAll('img'));
    if (frames.length < 2 || reduced || savingData) return;
    var i = 0;
    window.setInterval(function () {
      frames[i].classList.remove('on');
      i = (i + 1) % frames.length;
      frames[i].classList.add('on');
    }, hold);
  }

  reel(document.querySelector('.hero-art'), 6400);

  /* ── the player mock: scene, caption, line and tags all change together ─ */
  var screenArt = document.querySelector('.screen-art');
  var sceneTitle = document.getElementById('scene-title');
  var sceneCaption = document.getElementById('scene-caption');
  var sceneLine = document.getElementById('scene-line');
  var sceneBar = document.getElementById('scene-bar');
  var sceneElapsed = document.getElementById('scene-elapsed');

  var scenes = [
    {
      caption: 'The Hall',
      title: 'The Cup',
      line:
        '<b>“I am Yūsuf, and this is my brother.”</b> Ten years went quiet between those two sentences.',
      tags: ["Qur'an 12:90", 'Ṣaḥīḥ al-Bukhārī'],
      elapsed: '1:12',
      fill: 41,
    },
    {
      caption: 'The Road',
      title: 'The Best of Stories',
      line:
        'The dream was asked after at last, and the brothers were told to look at what they had done.',
      tags: ["Qur'an 12:100", 'Qur’an 12:111'],
      elapsed: '2:04',
      fill: 68,
    },
    {
      caption: 'The Well',
      title: 'The Well',
      line:
        'The Qur’an gives no sound to it, no plea, no record of what he said. Only the well, and the boy inside it.',
      tags: ["Qur'an 12:10", 'Tafsīr Ibn Kathīr'],
      elapsed: '0:38',
      fill: 22,
    },
    {
      caption: 'First Light',
      title: 'What It Cost',
      line:
        'The shirt was laid over his face and his sight came back. He had waited long enough to be believed.',
      tags: ["Qur'an 12:96"],
      elapsed: '1:47',
      fill: 55,
    },
  ];

  var tagsRow = document.querySelector('.tags');

  if (screenArt && sceneTitle && sceneLine && !reduced && !savingData) {
    var frames = Array.prototype.slice.call(screenArt.querySelectorAll('img'));
    var k = 0;

    window.setInterval(function () {
      k = (k + 1) % scenes.length;
      var s = scenes[k];

      if (frames.length) {
        frames.forEach(function (f) { f.classList.remove('on'); });
        frames[k % frames.length].classList.add('on');
      }

      sceneCaption.textContent = s.caption;
      sceneTitle.textContent = s.title;
      sceneLine.innerHTML = s.line;
      if (sceneElapsed) sceneElapsed.textContent = s.elapsed;
      if (sceneBar) sceneBar.style.width = s.fill + '%';
      if (tagsRow) {
        tagsRow.innerHTML = s.tags
          .map(function (t) { return '<span class="tag">' + t + '</span>'; })
          .join('');
      }
    }, 7200);

    if (sceneBar) sceneBar.style.width = scenes[0].fill + '%';
  }

  /* ── anchors inside the docs should not hide under the fixed nav ─────── */
  root.style.setProperty('--nav-h', (nav ? nav.offsetHeight : 64) + 'px');
})();
