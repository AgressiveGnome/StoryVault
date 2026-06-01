import { DEFAULT_USER_AVATAR, PINNED_DEF, PINNED_IDS, DEFAULT_CH_DESC } from "../data/channels.js";
import { CHANNEL_DESC_MAX, SIDEBAR_API_COUNT } from "../data/limits.js";
import { PRELOAD_CHANNEL_LINKS } from "../data/preloadVideos.js";
import { channelDescError, channelEmailInvalid, channelEmailRequired } from "../data/messages.js";
import {
    HIDDEN_PINNED_SESSION_KEY,
    UC_IDB_NAME,
    UC_IDB_STORE,
    USER_CH_LOCAL_KEY,
    VIDEO_CH_MAP_KEY,
} from "../data/storageKeys.js";
import { idbDelete, idbGet, idbPut } from "../utils/idb.js";
import { readJSON, writeJSON } from "../utils/storage.js";

let userChannels = [];
const avatarUrlById = {};
let ucReady = false;
const ucQueue = [];

const genUcId = () => `uc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export const isUserChannelId = (id) => id && String(id).indexOf("uc_") === 0;
export const isPinnedChannel = (id) => PINNED_IDS.includes(id);

const ensurePinnedInList = (list) => {
    const byId = Object.fromEntries(list.map((c) => [c.id, c]));
    PINNED_DEF.forEach((def) => {
        if (!byId[def.id]) {
            list.push({ ...def });
        } else {
            byId[def.id].pinned = true;
            if (def.email) byId[def.id].email = def.email;
        }
    });
    return list;
};

const sortChannelList = (list) => {
    const byId = Object.fromEntries(list.map((c) => [c.id, c]));
    const pinned = PINNED_IDS.map((id) => byId[id]).filter(Boolean);
    const rest = list
        .filter((c) => !isPinnedChannel(c.id))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return [...pinned, ...rest];
};

function flushReady() {
    ucReady = true;
    while (ucQueue.length) ucQueue.shift()();
}

const getHiddenPinnedIds = () => readJSON(sessionStorage, HIDDEN_PINNED_SESSION_KEY, []);

const hidePinnedForSession = (id) => {
    const hidden = getHiddenPinnedIds();
    if (!hidden.includes(id)) {
        hidden.push(id);
        writeJSON(sessionStorage, HIDDEN_PINNED_SESSION_KEY, hidden);
    }
};

const filterHiddenPinned = (list) => {
    const hidden = getHiddenPinnedIds();
    return list.filter((c) => !hidden.includes(c.id));
};

async function restoreUserChannels() {
    userChannels = [];
    let list = ensurePinnedInList(readJSON(localStorage, USER_CH_LOCAL_KEY, []));
    list = filterHiddenPinned(list);
    userChannels = sortChannelList(list);
    writeJSON(localStorage, USER_CH_LOCAL_KEY, userChannels);

    await Promise.all(
        userChannels.map(async (ch) => {
            const file = await idbGet(UC_IDB_NAME, UC_IDB_STORE, ch.id);
            if (file) avatarUrlById[ch.id] = URL.createObjectURL(file);
        })
    );
    flushReady();
}

export function ready() {
    return new Promise((resolve) => {
        if (ucReady) resolve();
        else ucQueue.push(resolve);
    });
}

const getPinnedDefaultAvatar = (id) => PINNED_DEF.find((p) => p.id === id)?.defaultAvatar || "";

export const getChannelAvatarUrl = (id) => {
    if (avatarUrlById[id]) return avatarUrlById[id];
    const pinned = getPinnedDefaultAvatar(id);
    if (pinned) return pinned;
    if (isUserChannelId(id)) return DEFAULT_USER_AVATAR;
    return "";
};

export const getUserChannels = () => userChannels.slice();
export const getUserChannelById = (id) =>
    isUserChannelId(id) ? userChannels.find((c) => c.id === id) || null : null;

export const isSidebarChannelsList = (container) => container?.id === "popularList";

export const resolveSidebarApiCount = (requested, container) => {
    if (!isSidebarChannelsList(container)) {
        const n = typeof requested === "number" ? requested : 12;
        return Math.min(n, 20);
    }
    return SIDEBAR_API_COUNT;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateChannelEmail = (text) => {
    const s = (text || "").trim();
    if (!s) return { ok: false, error: channelEmailRequired };
    if (!EMAIL_RE.test(s)) return { ok: false, error: channelEmailInvalid };
    return { ok: true, value: s };
};

export const validateChannelDesc = (text) => {
    const s = (text || "").trim();
    if (s.length > CHANNEL_DESC_MAX) return { ok: false, error: channelDescError(CHANNEL_DESC_MAX) };
    return { ok: true, value: s || DEFAULT_CH_DESC };
};

const getVideoChannelMap = () => readJSON(sessionStorage, VIDEO_CH_MAP_KEY, {});
const persistVideoChannelMap = (map) => writeJSON(sessionStorage, VIDEO_CH_MAP_KEY, map);

const ensurePreloadChannelMap = () => {
    const map = getVideoChannelMap();
    let changed = false;
    PRELOAD_CHANNEL_LINKS.forEach(({ videoId, channelId }) => {
        if (!map[videoId]) map[videoId] = [];
        if (!map[videoId].includes(channelId)) {
            map[videoId].push(channelId);
            changed = true;
        }
    });
    if (changed) persistVideoChannelMap(map);
};

export const addVideoToChannel = (videoId, channelId) => {
    const map = getVideoChannelMap();
    if (!map[videoId]) map[videoId] = [];
    if (!map[videoId].includes(channelId)) map[videoId].push(channelId);
    persistVideoChannelMap(map);
};

export const getVideoIdsForChannel = (channelId) => {
    ensurePreloadChannelMap();
    return Object.entries(getVideoChannelMap())
        .filter(([, ids]) => ids?.includes(channelId))
        .map(([vid]) => vid);
};

const removeChannelFromVideoMap = (channelId) => {
    const map = getVideoChannelMap();
    Object.keys(map).forEach((vid) => {
        map[vid] = map[vid].filter((cid) => cid !== channelId);
        if (!map[vid].length) delete map[vid];
    });
    persistVideoChannelMap(map);
};

export const createUserChannel = (name, email, description, avatarFile) =>
    new Promise((resolve) => {
        const t = (name || "").trim();
        if (!t) {
            resolve({ ok: false, error: "Название не может быть пустым" });
            return;
        }
        const emailCheck = validateChannelEmail(email);
        if (!emailCheck.ok) {
            resolve({ ok: false, error: emailCheck.error });
            return;
        }
        const descCheck = validateChannelDesc(description);
        if (!descCheck.ok) {
            resolve({ ok: false, error: descCheck.error });
            return;
        }
        const id = genUcId();
        const ch = {
            id,
            name: t,
            email: emailCheck.value,
            description: descCheck.value,
            pinned: false,
            createdAt: Date.now(),
        };
        const finish = () => {
            userChannels.unshift(ch);
            userChannels = sortChannelList(userChannels);
            if (!writeJSON(localStorage, USER_CH_LOCAL_KEY, userChannels)) {
                userChannels = userChannels.filter((c) => c.id !== id);
                resolve({ ok: false, error: "Не удалось сохранить канал" });
                return;
            }
            resolve({ ok: true, channel: ch });
        };
        if (avatarFile?.type?.startsWith("image/")) {
            idbPut(UC_IDB_NAME, UC_IDB_STORE, id, avatarFile).then((ok) => {
                if (ok) avatarUrlById[id] = URL.createObjectURL(avatarFile);
                finish();
            });
        } else finish();
    });

export const updateUserChannel = (id, name, email, description, avatarFile) =>
    new Promise((resolve) => {
        const ch = getUserChannelById(id);
        if (!ch) {
            resolve({ ok: false, error: "Канал не найден" });
            return;
        }
        const t = (name || "").trim();
        if (!t) {
            resolve({ ok: false, error: "Название не может быть пустым" });
            return;
        }
        const emailCheck = validateChannelEmail(email);
        if (!emailCheck.ok) {
            resolve({ ok: false, error: emailCheck.error });
            return;
        }
        const descCheck = validateChannelDesc(description);
        if (!descCheck.ok) {
            resolve({ ok: false, error: descCheck.error });
            return;
        }
        ch.name = t;
        ch.email = emailCheck.value;
        ch.description = descCheck.value;
        const finish = () => {
            userChannels = sortChannelList(userChannels);
            writeJSON(localStorage, USER_CH_LOCAL_KEY, userChannels);
            resolve({ ok: true, channel: ch });
        };
        if (avatarFile?.type?.startsWith("image/")) {
            if (avatarUrlById[id]?.startsWith("blob:")) URL.revokeObjectURL(avatarUrlById[id]);
            idbPut(UC_IDB_NAME, UC_IDB_STORE, id, avatarFile).then((ok) => {
                if (ok) avatarUrlById[id] = URL.createObjectURL(avatarFile);
                finish();
            });
        } else finish();
    });

export const deleteUserChannel = (id) =>
    new Promise((resolve) => {
        const idx = userChannels.findIndex((c) => c.id === id);
        if (idx < 0) {
            resolve(false);
            return;
        }
        if (isPinnedChannel(id)) {
            hidePinnedForSession(id);
        }
        if (avatarUrlById[id]?.startsWith("blob:")) {
            URL.revokeObjectURL(avatarUrlById[id]);
        }
        delete avatarUrlById[id];
        userChannels.splice(idx, 1);
        writeJSON(localStorage, USER_CH_LOCAL_KEY, userChannels);
        removeChannelFromVideoMap(id);
        if (isPinnedChannel(id)) {
            resolve(true);
            return;
        }
        idbDelete(UC_IDB_NAME, UC_IDB_STORE, id).then(() => resolve(true));
    });

restoreUserChannels();
