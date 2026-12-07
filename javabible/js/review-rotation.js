/* ==========================================================================
   JavaDev Bible — the home hero's code review comments (index.html only)
   ==========================================================================

   The hero holds several real review comments taken from topic pages, each
   a <figure class="hero-sample"> inside #hero-samples. Without JavaScript the
   first one shows and the rest stay hidden, so the hero reads as before.

   With JavaScript they take turns: one every ROTATE_MS, enough to read the
   diff and the comment. Rotation is content, not decoration, so it obeys the
   same rules as the rest of the site's motion:
   - it never starts under prefers-reduced-motion (the arrows still work);
   - it stops while the hero is off-screen or the tab is hidden;
   - it waits while the pointer or keyboard focus is inside the comment;
   - pressing Previous or Next stops it for good: the reader has taken over
     (this is the pause mechanism WCAG 2.2.2 asks for).
   The comment slides in from the side it comes from (Next: from the right,
   Previous: from the left) while the old one leaves the other way.
   All slides share one grid cell, so the hero is as tall as the longest
   comment and nothing below it moves when the comment changes.
   ========================================================================== */

(function () {
    'use strict';

    const box = document.getElementById('hero-samples');
    if (!box) return;
    const slides = Array.prototype.slice.call(box.querySelectorAll('.hero-sample'));
    if (slides.length < 2) return;

    const ES = document.documentElement.lang === 'es';
    const ROTATE_MS = 10000;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let current = 0;
    let timer = null;
    let stopped = reduceMotion;  // true once the reader uses the arrows
    let onScreen = true;
    let holding = false;         // pointer or focus inside the comment

    box.classList.add('is-rotating');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-roledescription', ES ? 'carrusel' : 'carousel');
    box.setAttribute('aria-label', ES ? 'Comentarios de code review' : 'Code review comments');

    // ── Controls ────────────────────────────────────────────────────────────

    function button(text, label) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hero-samples-btn';
        b.textContent = text;
        b.setAttribute('aria-label', label);
        return b;
    }

    const controls = document.createElement('div');
    controls.className = 'hero-samples-controls';
    const prev = button('←', ES ? 'Comentario anterior' : 'Previous comment');
    const count = document.createElement('span');
    count.className = 'hero-samples-count';
    const next = button('→', ES ? 'Comentario siguiente' : 'Next comment');
    controls.append(prev, count, next);
    box.appendChild(controls);

    // Announced only when the reader changes the comment, never on the timer.
    const live = document.createElement('p');
    live.className = 'hero-samples-live';
    live.setAttribute('aria-live', 'polite');
    box.appendChild(live);

    // ── State ───────────────────────────────────────────────────────────────

    function setActive(slide, active) {
        slide.inert = !active;
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    }

    // dir: 1 = forward (enters from the right), -1 = back (enters from the left).
    function show(index, dir, announce) {
        const target = (index + slides.length) % slides.length;
        if (target === current) return;
        const outgoing = slides[current];
        const incoming = slides[target];

        // Park the incoming slide on its entry side without animating the move,
        // then let the transition carry it to the centre.
        incoming.classList.add('is-instant');
        incoming.classList.remove('is-before', 'is-after');
        incoming.classList.add(dir > 0 ? 'is-after' : 'is-before');
        void incoming.offsetWidth;
        incoming.classList.remove('is-instant', 'is-before', 'is-after');
        setActive(incoming, true);

        outgoing.classList.remove('is-before', 'is-after');
        outgoing.classList.add(dir > 0 ? 'is-before' : 'is-after');
        setActive(outgoing, false);

        current = target;
        count.textContent = (current + 1) + ' / ' + slides.length;
        if (announce) {
            const link = incoming.querySelector('figcaption a');
            live.textContent = (ES ? 'Comentario ' : 'Comment ') + (current + 1) + ' / ' + slides.length +
                (link ? (ES ? ', de ' : ', from ') + link.textContent : '');
        }
    }

    function schedule() {
        clearTimeout(timer);
        timer = null;
        if (stopped || holding || !onScreen || document.hidden) return;
        timer = setTimeout(function () {
            show(current + 1, 1, false);
            schedule();
        }, ROTATE_MS);
    }

    function takeOver(dir) {
        stopped = true;
        schedule();
        show(current + dir, dir, true);
    }

    prev.addEventListener('click', function () { takeOver(-1); });
    next.addEventListener('click', function () { takeOver(1); });

    // Hold while the reader is on a comment; the controls count as on it.
    box.addEventListener('mouseenter', function () { holding = true; schedule(); });
    box.addEventListener('mouseleave', function () { holding = false; schedule(); });
    box.addEventListener('focusin', function () { holding = true; schedule(); });
    box.addEventListener('focusout', function (e) {
        if (box.contains(e.relatedTarget)) return;
        holding = false;
        schedule();
    });

    document.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            onScreen = entries[0].isIntersecting;
            schedule();
        }).observe(box);
    }

    slides.forEach(function (slide, i) {
        slide.hidden = false;
        setActive(slide, i === 0);
        if (i !== 0) slide.classList.add('is-after');
    });
    count.textContent = '1 / ' + slides.length;
    schedule();
})();
