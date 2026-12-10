/*
 * Learn pages: click-to-play YouTube (the iframe only loads when asked), the "Mark as watched" button,
 * and everything that shows watched progress. Progress itself is stored by learn-progress.js.
 */
(() => {
    const progress = window.LearnProgress;
    if (!progress) return;

    // Click to play: swap the thumbnail button for a youtube-nocookie iframe.
    document.querySelectorAll('[data-embed]').forEach((button) => {
        button.addEventListener('click', () => {
            const frame = document.createElement('iframe');
            frame.src = button.dataset.embed;
            frame.title = button.dataset.title || 'YouTube video';
            frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            frame.allowFullscreen = true;
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            button.replaceWith(frame);
            frame.focus();
            progress.markWatched(button.dataset.videoId);
            refresh();
        });
    });

    document.querySelectorAll('[data-watch-toggle]').forEach((button) => {
        button.addEventListener('click', () => {
            const id = button.dataset.videoId;
            progress.isWatched(id) ? progress.unmarkWatched(id) : progress.markWatched(id);
            refresh();
        });
    });

    function refresh() {
        document.querySelectorAll('[data-watch-toggle]').forEach((button) => {
            const watched = progress.isWatched(button.dataset.videoId);
            button.setAttribute('aria-pressed', String(watched));
            button.classList.toggle('is-watched', watched);
            button.querySelector('[data-label]').textContent = watched ? 'Watched' : 'Mark as watched';
        });

        document.querySelectorAll('.vcard[data-video-id]').forEach((card) => {
            card.classList.toggle('is-watched', progress.isWatched(card.dataset.videoId));
        });

        document.querySelectorAll('[data-course-progress]').forEach((card) => {
            const ids = JSON.parse(card.dataset.lessons || '[]');
            const urls = JSON.parse(card.dataset.urls || '[]');
            const done = progress.countWatched(ids);
            const next = progress.firstUnwatchedIndex(ids);
            const bar = card.querySelector('[data-progress-bar]');
            const link = card.querySelector('[data-progress-continue]');

            bar.setAttribute('aria-valuenow', String(done));
            bar.firstElementChild.style.width = ids.length ? `${Math.round((done / ids.length) * 100)}%` : '0%';
            card.querySelector('[data-progress-text]').textContent = card.dataset.template.replace(':done', done).replace(':total', ids.length);

            if (next === -1) {
                link.href = urls[0];
                link.querySelector('[data-progress-label]').textContent = 'Watch again';
            } else {
                link.href = urls[next];
                link.querySelector('[data-progress-label]').textContent = done === 0 ? `Start lesson ${next + 1}` : `Continue lesson ${next + 1}`;
            }
        });

        document.querySelectorAll('[data-lessons-list]').forEach((list) => {
            const rows = [...list.querySelectorAll('[data-lesson-id]')];
            const nextIndex = progress.firstUnwatchedIndex(rows.map((row) => row.dataset.lessonId));
            rows.forEach((row, index) => {
                const watched = progress.isWatched(row.dataset.lessonId);
                row.classList.toggle('is-watched', watched);
                row.classList.toggle('is-next', index === nextIndex);
                row.querySelector('[data-next-tag]').hidden = index !== nextIndex;
                row.querySelector('[data-watched-sr]').hidden = !watched;
            });
        });
    }

    refresh();
})();
