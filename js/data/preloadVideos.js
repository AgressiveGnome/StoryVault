export const PRELOAD_VIDEOS = [
    {
        id: "v_preload_cat_rat",
        src: "../static/Video/cat_rat.mp4",
        channelId: "uc_pin_cats",
        meta: {
            id: "v_preload_cat_rat",
            title: "Кот и крыса",
            description: "Старое миленькое видео с Ютуба",
            fileName: "cat_rat.mp4",
            addedAt: 1735776000000,
            static: true,
        },
    },
    {
        id: "v_preload_first_game",
        src: "../static/Video/first_game.mp4",
        channelId: "uc_pin_projects",
        meta: {
            id: "v_preload_first_game",
            title: "Первый проект",
            description: "Это моя игра на Юнити для электива Разработка на C# с нуля для Unity в прошлом семестре, запись для преподавателя",
            fileName: "first_game.mp4",
            addedAt: 1735689600000,
            static: true,
        },
    },
];

export const STATIC_VIDEO_IDS = new Set(PRELOAD_VIDEOS.map((v) => v.id));

export const PRELOAD_CHANNEL_LINKS = PRELOAD_VIDEOS.map(({ id, channelId }) => ({
    videoId: id,
    channelId,
}));
