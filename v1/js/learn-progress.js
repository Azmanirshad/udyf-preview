/*
 * Watched progress for Learn videos.
 * For now it lives in this browser's localStorage (there is no member login yet). Pages only talk to this module,
 * so moving progress to the server later means changing this one file.
 */
window.LearnProgress = (() => {
    const KEY = 'udyf.learn.watched.v1';

    const read = () => {
        try {
            const ids = JSON.parse(localStorage.getItem(KEY) || '[]');
            return new Set(Array.isArray(ids) ? ids.map(String) : []);
        } catch (e) {
            return new Set();
        }
    };

    const write = (ids) => {
        try { localStorage.setItem(KEY, JSON.stringify([...ids])); } catch (e) { /* private mode or storage full */ }
    };

    return {
        isWatched: (id) => read().has(String(id)),
        markWatched(id) { const ids = read(); ids.add(String(id)); write(ids); },
        unmarkWatched(id) { const ids = read(); ids.delete(String(id)); write(ids); },
        countWatched(list) { const ids = read(); return list.filter((id) => ids.has(String(id))).length; },
        /** Index of the first lesson not watched yet, or -1 when all are watched. */
        firstUnwatchedIndex(list) { const ids = read(); return list.findIndex((id) => !ids.has(String(id))); },
    };
})();
