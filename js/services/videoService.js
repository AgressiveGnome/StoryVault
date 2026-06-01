import { THUMB_PATH } from "../data/assets.js";
import { VIDEO_DESC_MAX } from "../data/limits.js";
import { PRELOAD_VIDEOS, STATIC_VIDEO_IDS } from "../data/preloadVideos.js";
import { videoDescError } from "../data/messages.js";
import {
    VIDEO_IDB_NAME,
    VIDEO_IDB_STORE,
    VIDEO_META_KEY,
    VIDEO_SESSION_KEY,
} from "../data/storageKeys.js";
import { idbDelete, idbGet, idbPut } from "../utils/idb.js";
import { readJSON, writeJSON } from "../utils/storage.js";

let videos = [];
const urlById = {};
let storeReady = false;
const readyQueue = [];

const genId = () => `v_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export const isStaticVideo = (id) => STATIC_VIDEO_IDS.has(id);

export const isVideoFile = (file) => {
    if (!file) return false;
    if (file.type && file.type.indexOf("video/") === 0) return true;
    const n = (file.name || "").toLowerCase();
    return [".mp4", ".webm", ".ogg", ".mov"].some((ext) => n.endsWith(ext));
};

export const validateVideoDesc = (text) => {
    const s = (text || "").trim();
    if (s.length > VIDEO_DESC_MAX) return { ok: false, error: videoDescError(VIDEO_DESC_MAX) };
    return { ok: true, value: s };
};

function persistSession() {
    const userVideos = videos.filter((v) => !isStaticVideo(v.id));
    writeJSON(sessionStorage, VIDEO_SESSION_KEY, userVideos);
    const meta = userVideos.map((v) => ({
        id: v.id,
        title: v.title,
        description: v.description,
        fileName: v.fileName,
        addedAt: v.addedAt,
    }));
    writeJSON(localStorage, VIDEO_META_KEY, meta);
}

function injectPreloadVideos() {
    PRELOAD_VIDEOS.forEach((pv) => {
        const idx = videos.findIndex((v) => v.id === pv.id);
        if (idx >= 0) videos.splice(idx, 1);
        videos.push({ ...pv.meta });
        urlById[pv.id] = pv.src;
    });
}

function flushReady() {
    storeReady = true;
    while (readyQueue.length) readyQueue.shift()();
}

async function restoreVideos() {
    videos = readJSON(sessionStorage, VIDEO_SESSION_KEY, []);
    await Promise.all(
        videos.map(async (v) => {
            if (isStaticVideo(v.id)) return;
            const file = await idbGet(VIDEO_IDB_NAME, VIDEO_IDB_STORE, v.id);
            if (file) urlById[v.id] = URL.createObjectURL(file);
        })
    );
    injectPreloadVideos();
    flushReady();
}

export function ready() {
    return new Promise((resolve) => {
        if (storeReady) resolve();
        else readyQueue.push(resolve);
    });
}

export const getVideos = () => videos.slice();
export const getVideoById = (id) => videos.find((v) => v.id === id) || null;
export const getVideoUrl = (id) => urlById[id] || null;

export const formatDate = (ts) =>
    new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });

export const addVideo = (file, title, description) =>
    new Promise((resolve) => {
        if (!isVideoFile(file)) {
            resolve({ ok: false, error: "Выберите видеофайл (.mp4, .webm и т.д.)" });
            return;
        }
        const t = (title || "").trim();
        if (!t) {
            resolve({ ok: false, error: "Укажите название видео" });
            return;
        }
        const descCheck = validateVideoDesc(description);
        if (!descCheck.ok) {
            resolve({ ok: false, error: descCheck.error });
            return;
        }
        const id = genId();
        const item = {
            id,
            title: t,
            description: descCheck.value,
            fileName: file.name || "video",
            addedAt: Date.now(),
        };
        idbPut(VIDEO_IDB_NAME, VIDEO_IDB_STORE, id, file).then((ok) => {
            if (!ok) {
                resolve({ ok: false, error: "Не удалось сохранить файл" });
                return;
            }
            videos.unshift(item);
            urlById[id] = URL.createObjectURL(file);
            persistSession();
            resolve({ ok: true, video: item });
        });
    });

export const updateVideo = (id, title, description) => {
    if (isStaticVideo(id)) return false;
    const v = getVideoById(id);
    if (!v) return false;
    const t = (title || "").trim();
    if (!t) return false;
    const descCheck = validateVideoDesc(description);
    if (!descCheck.ok) return false;
    v.title = t;
    v.description = descCheck.value;
    persistSession();
    return true;
};

export const deleteVideo = (id) =>
    new Promise((resolve) => {
        if (isStaticVideo(id)) {
            resolve(false);
            return;
        }
        const idx = videos.findIndex((v) => v.id === id);
        if (idx < 0) {
            resolve(false);
            return;
        }
        if (urlById[id]) {
            URL.revokeObjectURL(urlById[id]);
            delete urlById[id];
        }
        videos.splice(idx, 1);
        persistSession();
        idbDelete(VIDEO_IDB_NAME, VIDEO_IDB_STORE, id).then(() => resolve(true));
    });

export { THUMB_PATH };
restoreVideos();
