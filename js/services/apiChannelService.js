import { DEFAULT_CHANNEL_DESC, getApiUrl } from "../data/api.js";
import { CHANNEL_EDIT_PREFIX, POPULAR_SESSION_KEY } from "../data/storageKeys.js";
import { readJSON, writeJSON } from "../utils/storage.js";

export const mapUser = (u) => {
    const n = u.name || {};
    const p = u.picture || {};
    const l = u.login || {};
    return {
        uuid: l.uuid || l.username,
        first: n.first || "",
        last: n.last || "",
        fullName: `${n.first || ""} ${n.last || ""}`.trim(),
        picture: p.medium || p.thumbnail || "",
        email: u.email || "",
        raw: u,
    };
};

export const saveUsersForChannelPage = (results) => {
    const map = readJSON(sessionStorage, POPULAR_SESSION_KEY, {});
    results.forEach((raw) => {
        const u = mapUser(raw);
        if (u.uuid) map[u.uuid] = raw;
    });
    writeJSON(sessionStorage, POPULAR_SESSION_KEY, map);
};

export const getRawUserFromSession = (uuid) => {
    const map = readJSON(sessionStorage, POPULAR_SESSION_KEY, {});
    return map[uuid] || null;
};

export const getEditOverrides = (uuid) => readJSON(localStorage, CHANNEL_EDIT_PREFIX + uuid, null);

export const saveEditOverrides = (uuid, data) => {
    try {
        localStorage.setItem(CHANNEL_EDIT_PREFIX + uuid, JSON.stringify(data));
    } catch {
        alert("Не удалось сохранить");
    }
};

export const removeChannelFromStorage = (uuid) => {
    localStorage.removeItem(CHANNEL_EDIT_PREFIX + uuid);
    const map = readJSON(sessionStorage, POPULAR_SESSION_KEY, {});
    if (map[uuid]) {
        delete map[uuid];
        writeJSON(sessionStorage, POPULAR_SESSION_KEY, map);
    }
};

export const fetchPopular = (count) =>
    fetch(getApiUrl(count)).then((res) => {
        if (!res.ok) throw new Error("network");
        return res.json();
    });

export const cloneObj = (o) => {
    try {
        return JSON.parse(JSON.stringify(o));
    } catch {
        return {};
    }
};

export { DEFAULT_CHANNEL_DESC };
