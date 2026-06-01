import { sortLabels } from "../data/messages.js";
import { qs } from "../utils/dom.js";

export class SortToolbar {
    constructor(onChange) {
        this.onChange = onChange;
        this.sortBy = "date";
        this.sortDir = "desc";
        this.sortByEl = qs("#videoSortBy");
        this.sortDirBtn = qs("#videoSortDir");
    }

    getSortDirLabel() {
        if (this.sortBy === "title") return this.sortDir === "asc" ? sortLabels.titleAsc : sortLabels.titleDesc;
        return this.sortDir === "desc" ? sortLabels.dateDesc : sortLabels.dateAsc;
    }

    bind() {
        if (this.sortByEl) {
            this.sortByEl.addEventListener("change", () => {
                this.sortBy = this.sortByEl.value === "title" ? "title" : "date";
                this.sortDir = this.sortBy === "title" ? "asc" : "desc";
                this.updateLabel();
                this.onChange();
            });
        }
        if (this.sortDirBtn) {
            this.sortDirBtn.addEventListener("click", () => {
                this.sortDir = this.sortDir === "asc" ? "desc" : "asc";
                this.updateLabel();
                this.onChange();
            });
        }
        this.updateLabel();
    }

    updateLabel() {
        if (this.sortDirBtn) this.sortDirBtn.textContent = this.getSortDirLabel();
    }

    getState() {
        return { sortBy: this.sortBy, sortDir: this.sortDir };
    }
}
