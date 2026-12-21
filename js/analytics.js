/*
 * GA4 custom events for cognitive-center.com.
 *
 * The Google tag itself (gtag.js + config) is inlined in the <head> of every page;
 * this file only adds events that GA4 "Enhanced measurement" does not collect on its own.
 *
 *   language_switch  from_language, to_language
 *   test_start       test_name
 *   test_complete    test_name
 *   contact_click    method (email | phone)
 *   scroll           percent_scrolled (25 | 50 | 75; GA4 itself sends 90)
 *
 * Privacy: the screening tests are health-related, so answers, scores and
 * interpretations are never sent - only the fact that a test was started / finished.
 */
(function () {
    'use strict';

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () { window.dataLayer.push(arguments); };
    }

    function send(name, params) {
        try { window.gtag('event', name, params || {}); } catch (e) { /* analytics must never break the page */ }
    }

    var pageLang = (document.documentElement.getAttribute('lang') || 'und').slice(0, 2).toLowerCase();
    var pageName = (location.pathname.split('/').pop() || 'index.html').replace(/\.html?$/i, '') || 'index';

    /* ---------------------------------------------------------- clicks */
    document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a') : null;
        if (!a) return;

        if (a.classList.contains('language-option')) {
            if (a.classList.contains('current')) return;
            var code = a.querySelector('.language-code');
            var to = ((code ? code.textContent : a.textContent) || '').trim().slice(0, 2).toLowerCase();
            if (to) send('language_switch', { from_language: pageLang, to_language: to });
            return;
        }

        var href = a.getAttribute('href') || '';
        if (/^mailto:/i.test(href)) send('contact_click', { method: 'email' });
        else if (/^tel:/i.test(href)) send('contact_click', { method: 'phone' });
    }, true);

    /* ----------------------------------------------------------- tests */
    function initTests() {
        var result = document.getElementById('results') ||
                     document.getElementById('result-screen') ||
                     document.getElementById('result');
        if (!result) return;

        function shown() {
            if (result.classList.contains('hidden')) return false;
            if (!(result.offsetWidth || result.offsetHeight || result.getClientRects().length)) return false;
            return (result.textContent || '').trim().length > 0;
        }
        if (shown()) return;            // already visible on load: not a result panel

        var started = false, completed = false;

        function start() {
            if (started) return;
            started = true;
            send('test_start', { test_name: pageName });
        }
        function check() {
            if (completed || !shown()) return;
            completed = true;
            start();
            send('test_complete', { test_name: pageName });
        }

        var scope = document.querySelector('main') || document.body;
        scope.addEventListener('change', function (e) {
            if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) start();
        }, true);
        scope.addEventListener('click', function (e) {
            if (e.target && e.target.closest && e.target.closest('button, input[type="button"], input[type="submit"]')) start();
            setTimeout(check, 400);
        }, true);

        if (window.MutationObserver) {
            new MutationObserver(check).observe(result, {
                attributes: true, attributeFilter: ['class', 'style', 'hidden'], childList: true
            });
        }
    }

    /* ---------------------------------------------------- scroll depth */
    function initScroll() {
        var marks = [25, 50, 75], ticking = false;

        function measure() {
            ticking = false;
            var doc = document.documentElement;
            var full = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
            var view = window.innerHeight || doc.clientHeight;
            if (full <= view * 1.2) return;                 // nothing to scroll
            var pct = ((window.pageYOffset || doc.scrollTop || 0) + view) / full * 100;
            while (marks.length && pct >= marks[0]) {
                send('scroll', { percent_scrolled: marks.shift() });
            }
            if (!marks.length) window.removeEventListener('scroll', onScroll);
        }
        function onScroll() {
            if (ticking) return;
            ticking = true;
            (window.requestAnimationFrame || setTimeout)(measure);
        }
        // only react to real scrolling, so a tall first screen does not count as "read"
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    function init() { initTests(); initScroll(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
