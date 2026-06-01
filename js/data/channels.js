import { DEFAULT_USER_AVATAR, PINNED_AVATAR_CATS, PINNED_AVATAR_PROJECTS } from "./assets.js";

export const DEFAULT_CH_DESC = "Описания нет";
export const DEFAULT_CHANNEL_EMAIL = "kar140306@gmail.com";
export const PINNED_IDS = ["uc_pin_projects", "uc_pin_cats"];

export const PINNED_DEF = [
    {
        id: "uc_pin_projects",
        name: "Мои проекты",
        email: DEFAULT_CHANNEL_EMAIL,
        description: DEFAULT_CH_DESC,
        pinned: true,
        createdAt: 0,
        defaultAvatar: PINNED_AVATAR_PROJECTS,
    },
    {
        id: "uc_pin_cats",
        name: "Котики",
        email: DEFAULT_CHANNEL_EMAIL,
        description: DEFAULT_CH_DESC,
        pinned: true,
        createdAt: 0,
        defaultAvatar: PINNED_AVATAR_CATS,
    },
];

export { DEFAULT_USER_AVATAR };
