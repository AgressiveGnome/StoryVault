export const filterByQuery = (list, query, fields) => {
    const q = (query || "").trim().toLowerCase();
    if (!q) return [...list];
    return list.filter((item) =>
        fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q))
    );
};

export const sortBy = (list, { key, dir }) => {
    const mult = dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
        const cmp =
            key === "title"
                ? (a.title || "").localeCompare(b.title || "", "ru", { sensitivity: "base" })
                : (a.addedAt || 0) - (b.addedAt || 0);
        return cmp * mult;
    });
};

export const pipe =
    (...fns) =>
    (value) =>
        fns.reduce((acc, fn) => fn(acc), value);
