export const MSG = {
    videoEmpty: "Пока нет видео. Нажмите «Создать».",
    videoNotFound: "Ничего не найдено",
    videoMissing: "Видео не найдено.",
    videoSessionExpired: "Видео не найдено. Возможно, сессия истекла — загрузите снова.",
    videoFileMissing: "Файл видео недоступен. Загрузите видео заново.",
    channelVideosEmpty: "Пока нет видео",
    channelMissing: "Не указан канал.",
    channelNotFound: "Канал не найден. Откройте его из списка популярных каналов.",
    channelsApiError: "Не удалось загрузить популярные каналы",
    channelsListApiError: "Не удалось загрузить каналы",
    loading: "Загрузка…",
    addToChannel: "Добавить в канал",
    createChannel: "Создать канал",
    titleRequired: "Название не может быть пустым",
    videoFileRequired: "Выберите видеофайл (.mp4, .webm и т.д.)",
    videoTitleRequired: "Укажите название видео",
    saveFailed: "Не удалось сохранить",
    saveFileFailed: "Не удалось сохранить файл",
    channelNotFoundEdit: "Канал не найден",
    commentEmpty: "Введите текст комментария",
};

export const sortLabels = {
    dateDesc: "Сначала новые",
    dateAsc: "Сначала старые",
    titleAsc: "А-Я",
    titleDesc: "Я-А",
};

export const videoDescError = (max) => `Описание не длиннее ${max} символов`;
export const channelDescError = (max) => `Описание не длиннее ${max} символов`;
export const channelEmailRequired = "Укажите email";
export const channelEmailInvalid = "Некорректный email";
export const commentEmptyError = MSG.commentEmpty;
export const commentTooLongError = (max) => `Комментарий не длиннее ${max} символов`;
