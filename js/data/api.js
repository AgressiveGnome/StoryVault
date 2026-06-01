export const DEFAULT_CHANNEL_DESC = "Описания нет";

export function getApiUrl(results) {
    return `https://randomuser.me/api/?results=${results || 8}`;
}
