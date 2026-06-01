import { COMMENT_MAX } from "../data/limits.js";
import { commentEmptyError, commentTooLongError } from "../data/messages.js";
import { COMMENTS_SESSION_KEY } from "../data/storageKeys.js";
import { readJSON, writeJSON } from "../utils/storage.js";

const readAll = () => readJSON(sessionStorage, COMMENTS_SESSION_KEY, {});

const persistAll = (map) => writeJSON(sessionStorage, COMMENTS_SESSION_KEY, map);

export const getComments = (videoId) => (readAll()[videoId] || []).slice();

export const addComment = (videoId, text) => {
    const s = (text || "").trim();
    if (!s) return { ok: false, error: commentEmptyError };
    if (s.length > COMMENT_MAX) return { ok: false, error: commentTooLongError(COMMENT_MAX) };

    const map = readAll();
    if (!map[videoId]) map[videoId] = [];
    const comment = {
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        text: s,
        addedAt: Date.now(),
    };
    map[videoId].unshift(comment);
    persistAll(map);
    return { ok: true, comment };
};
