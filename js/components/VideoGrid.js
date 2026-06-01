import { VideoCard } from "./VideoCard.js";
import { clear, el } from "../utils/dom.js";

export class VideoGrid {
    constructor(container) {
        this.container = container;
    }

    render(list, emptyText) {
        clear(this.container);
        if (!list.length) {
            this.container.appendChild(el("p", "emptyVideos", { text: emptyText }));
            return;
        }
        list.forEach((v) => this.container.appendChild(VideoCard.build(v)));
    }
}
