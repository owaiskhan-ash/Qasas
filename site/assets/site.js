/* Qasas, web.
 *
 * Everything here is optional. With scripting off, the page is fully readable:
 * the first hero frame is shown and the player keeps its opening scene. Nothing
 * here is needed to reach the download or the policies.
 *
 * Motion rules, taken from the app:
 *   slow fades, long crossfades, at most a few pixels of drift
 *   nothing bounces, nothing spins, nothing flashes
 *   prefers-reduced-motion turns all of it off
 */

(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── subtle splash screen, once per session ───────────────────────────── */
  var splash = document.getElementById('splash');
  if (splash) {
    var seen = false;
    try {
      seen = window.sessionStorage.getItem('qasas.splash.v1') === '1';
    } catch (e) {
      seen = false;
    }

    if (reduced || seen) {
      splash.classList.add('is-gone');
      splash.setAttribute('aria-hidden', 'true');
    } else {
      try {
        window.sessionStorage.setItem('qasas.splash.v1', '1');
      } catch (e) {}

      var dismissed = false;
      var dismissSplash = function () {
        if (dismissed) return;
        dismissed = true;
        splash.classList.add('is-leaving');
        splash.setAttribute('aria-hidden', 'true');
        window.setTimeout(function () {
          splash.classList.add('is-gone');
        }, 680);
      };

      window.setTimeout(dismissSplash, 1150);
      splash.addEventListener('click', dismissSplash);
      window.addEventListener('wheel', dismissSplash, { once: true, passive: true });
      window.addEventListener('touchstart', dismissSplash, { once: true, passive: true });
      window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') dismissSplash();
      }, { once: true });
    }
  }

  /* ── current year, so the footer does not go stale ───────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── the nav settles once you leave the hero ─────────────────────────── */
  var nav = document.getElementById('nav');
  if (nav) {
    var settled = false;
    var onScroll = function () {
      var next = window.scrollY > 40;
      if (next === settled) return;
      settled = next;
      nav.classList.toggle('settled', next);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /*
   * On a phone the hero reel is three full bleed images crossfading behind
   * text. If the connection is metered or the user has asked to save data,
   * the first frame is enough: still the art, just not animated.
   */
  var conn =
    navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var savingData = !!(conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));

  /*
   * Run a repeating job only while its element is on screen.
   *
   * Both animations on this page swap full bleed images and rewrite text, so
   * running them while their section is scrolled away decoded bitmaps and did
   * layout for something nobody could see, which is work stolen from the scroll.
   * Paused when off screen, resumed when back. If the observer is missing the
   * job simply runs as it always did.
   */
  function whileVisible(el, start, stop) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      start();
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) start();
          else stop();
        });
      },
      { threshold: 0 },
    );
    io.observe(el);
  }

  /* ── the hero reel: 6.4s hold, 1.8s crossfade ────────────────────────── */
  var heroArt = document.querySelector('.hero-art');
  if (heroArt) {
    var frames = Array.prototype.slice.call(heroArt.querySelectorAll('img'));
    if (frames.length > 1 && !reduced && !savingData) {
      var frame = 0;
      var reelTimer = null;
      var step = function () {
        frames[frame].classList.remove('on');
        frame = (frame + 1) % frames.length;
        frames[frame].classList.add('on');
      };
      whileVisible(
        heroArt,
        function () {
          if (reelTimer) return;
          reelTimer = window.setInterval(step, 6400);
        },
        function () {
          window.clearInterval(reelTimer);
          reelTimer = null;
        },
      );
    }
  }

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
    var shot = Array.prototype.slice.call(screenArt.querySelectorAll('img'));
    var k = 0;

    var next = function () {
      k = (k + 1) % scenes.length;
      var s = scenes[k];

      if (shot.length) {
        shot.forEach(function (f) { f.classList.remove('on'); });
        shot[k % shot.length].classList.add('on');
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
    };

    var mockTimer = null;
    whileVisible(
      screenArt,
      function () {
        if (mockTimer) return;
        mockTimer = window.setInterval(next, 7200);
      },
      function () {
        window.clearInterval(mockTimer);
        mockTimer = null;
      },
    );

    if (sceneBar) sceneBar.style.width = scenes[0].fill + '%';
  }

})();
