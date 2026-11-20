/* Accordion for the "About Us" pages (about_en / about_ru / about_es).
   Handles header clicks, in-page .internal-link jumps and #hash deep links
   such as about_en.html#mission used by the site footer. */
(function () {
    'use strict';

    function init() {
        var accordion = document.getElementById('about-us-accordion');
        if (!accordion) return;

        var headers = accordion.querySelectorAll('.cbm-category-header');
        if (!headers.length) return;

        function closePanel(header) {
            var content = header.nextElementSibling;
            header.classList.remove('active');
            header.setAttribute('aria-expanded', 'false');
            if (content) content.style.maxHeight = null;
        }

        function openPanel(header) {
            if (!header) return;
            Array.prototype.forEach.call(headers, function (other) {
                if (other !== header) closePanel(other);
            });
            var content = header.nextElementSibling;
            header.classList.add('active');
            header.setAttribute('aria-expanded', 'true');
            if (content) content.style.maxHeight = content.scrollHeight + 'px';
        }

        Array.prototype.forEach.call(headers, function (header) {
            header.setAttribute('role', 'button');
            header.setAttribute('tabindex', '0');
            header.setAttribute('aria-expanded', 'false');

            header.addEventListener('click', function () {
                if (this.classList.contains('active')) {
                    closePanel(this);
                } else {
                    openPanel(this);
                }
            });

            header.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
                    event.preventDefault();
                    this.click();
                }
            });
        });

        // Links inside one panel that point at another panel.
        Array.prototype.forEach.call(document.querySelectorAll('.internal-link'), function (link) {
            link.addEventListener('click', function (event) {
                event.preventDefault();
                var target = document.getElementById(this.getAttribute('data-target'));
                if (!target) return;
                openPanel(target);
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });

        // Deep links: #mission, #tasks, #who-we-are, #contacts (and the
        // *-header ids themselves) should open the matching panel.
        function headerFromHash(hash) {
            var id = String(hash || '').replace(/^#/, '');
            if (!id) return null;
            try {
                id = decodeURIComponent(id);
            } catch (e) { /* keep the raw value */ }
            var el = document.getElementById(id) || document.getElementById(id + '-header');
            if (!el) return null;
            if (el.classList.contains('cbm-category-header')) return el;
            // In case the hash points at an element inside a panel.
            var category = el.closest ? el.closest('.cbm-category') : null;
            return category ? category.querySelector('.cbm-category-header') : null;
        }

        function openFromHash(scroll) {
            var header = headerFromHash(window.location.hash);
            if (!header) return;
            openPanel(header);
            if (scroll) {
                // Let the panel finish expanding before scrolling to it.
                window.setTimeout(function () {
                    header.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 50);
            }
        }

        openFromHash(true);
        window.addEventListener('hashchange', function () {
            openFromHash(true);
        });

        // Keep an open panel sized correctly when the layout reflows.
        window.addEventListener('resize', function () {
            Array.prototype.forEach.call(headers, function (header) {
                if (!header.classList.contains('active')) return;
                var content = header.nextElementSibling;
                if (content) content.style.maxHeight = content.scrollHeight + 'px';
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
