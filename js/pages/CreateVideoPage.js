import { MSG } from "../data/messages.js";
import { HTML, videoUrl } from "../data/routes.js";
import { qs } from "../utils/dom.js";
import {
    addVideo,
    isVideoFile,
    validateVideoDesc,
} from "../services/videoService.js";
import { BasePage } from "./BasePage.js";

export class CreateVideoPage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const form = qs("#uploadForm");
        if (!form) return;

        const fileIn = qs("#videoFile");
        const titleIn = qs("#videoTitle");
        const descIn = qs("#videoDesc");
        const errEl = qs("#uploadErr");
        const titleFieldErr = qs("#titleFieldErr");
        const fileFieldErr = qs("#fileFieldErr");
        const descFieldErr = qs("#descFieldErr");

        const clearErrors = () => {
            [titleFieldErr, fileFieldErr, descFieldErr].forEach((e) => e && (e.textContent = ""));
            [titleIn, fileIn, descIn].forEach((i) => i?.classList.remove("fieldIn--err"));
        };

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            clearErrors();
            if (errEl) {
                errEl.hidden = true;
                errEl.textContent = "";
            }

            let ok = true;
            const title = titleIn?.value.trim() || "";
            const file = fileIn?.files?.[0];

            if (!title) {
                if (titleFieldErr) titleFieldErr.textContent = MSG.titleRequired;
                titleIn?.classList.add("fieldIn--err");
                ok = false;
            }
            if (!file || !isVideoFile(file)) {
                if (fileFieldErr) fileFieldErr.textContent = MSG.videoFileRequired;
                fileIn?.classList.add("fieldIn--err");
                ok = false;
            }
            if (!ok) return;

            const descCheck = validateVideoDesc(descIn?.value || "");
            if (!descCheck.ok) {
                if (descFieldErr) descFieldErr.textContent = descCheck.error;
                descIn?.classList.add("fieldIn--err");
                return;
            }

            addVideo(file, title, descCheck.value).then((res) => {
                if (!res.ok) {
                    if (errEl) {
                        errEl.textContent = res.error || "Ошибка";
                        errEl.hidden = false;
                    }
                    return;
                }
                window.location.href = videoUrl(res.video.id);
            });
        });

        titleIn?.addEventListener("input", () => {
            if (titleIn.value.trim()) titleFieldErr && (titleFieldErr.textContent = "");
            titleIn.classList.remove("fieldIn--err");
        });
        fileIn?.addEventListener("change", () => {
            fileFieldErr && (fileFieldErr.textContent = "");
            fileIn.classList.remove("fieldIn--err");
        });
        descIn?.addEventListener("input", () => {
            descFieldErr && (descFieldErr.textContent = "");
            descIn.classList.remove("fieldIn--err");
        });
    }
}
