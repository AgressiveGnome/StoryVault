import { MSG } from "../data/messages.js";
import { filterByQuery, sortBy } from "../utils/array.js";
import { qs } from "../utils/dom.js";
import { getVideos } from "../services/videoService.js";
import { VideoGrid } from "../components/VideoGrid.js";
import { SortToolbar } from "../components/SortToolbar.js";
import { BasePage } from "./BasePage.js";

export class HomePage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const grid = new VideoGrid(qs("#videoGrid"));
        const searchIn = qs("#homeSearchIn");
        const searchForm = qs("#homeSearchForm");
        const toolbar = new SortToolbar(() => this.render(grid, searchIn, toolbar));

        if (searchForm) {
            searchForm.addEventListener("submit", (e) => {
                e.preventDefault();
                this.render(grid, searchIn, toolbar);
            });
        }
        if (searchIn) searchIn.addEventListener("input", () => this.render(grid, searchIn, toolbar));

        toolbar.bind();
        this.render(grid, searchIn, toolbar);
    }

    render(grid, searchIn, toolbar) {
        const all = getVideos();
        const query = searchIn?.value || "";
        const { sortBy: key, sortDir: dir } = toolbar.getState();
        const filtered = filterByQuery(all, query, ["title", "description"]);
        const sorted = sortBy(filtered, { key, dir });
        let empty = MSG.videoEmpty;
        if (all.length && !filtered.length) empty = MSG.videoNotFound;
        grid.render(sorted, empty);
    }
}
