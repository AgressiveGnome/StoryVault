import { videoUrl } from "../data/routes.js";
import { formatDate, THUMB_PATH } from "../services/videoService.js";
import { el } from "../utils/dom.js";

export class VideoCard {
    static build(video) {
        const card = el("article", "card");
        const link = el("a", "cardLinkInner", { href: videoUrl(video.id) });

        const pic = el("div", "pic");
        const img = el("img", "thumbImg", { src: THUMB_PATH, alt: "" });
        img.onerror = () => {
            img.style.display = "none";
        };
        pic.appendChild(img);

        const t1 = el("div", "t1", { text: video.title });
        const t2 = el("div", "t2", { text: formatDate(video.addedAt) });

        link.append(pic, t1, t2);
        card.appendChild(link);
        return card;
    }
}
