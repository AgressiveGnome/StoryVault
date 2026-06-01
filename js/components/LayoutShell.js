import { ChannelSidebar } from "./ChannelSidebar.js";
import { qs } from "../utils/dom.js";

export class LayoutShell {
    static mountSidebar(apiCount = 8) {
        const list = qs("#popularList");
        if (list) ChannelSidebar.load(list, apiCount);
    }
}
