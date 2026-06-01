import { LayoutShell } from "../components/LayoutShell.js";

export class BasePage {
    constructor(pageId) {
        this.pageId = pageId;
    }

    async init() {}

    destroy() {}

    mountSidebar(apiCount = 8) {
        LayoutShell.mountSidebar(apiCount);
    }
}
