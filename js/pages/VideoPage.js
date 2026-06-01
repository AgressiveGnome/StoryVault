import { MSG } from "../data/messages.js";
import { HTML } from "../data/routes.js";
import { qs, clear, el } from "../utils/dom.js";
import {
    deleteVideo,
    formatDate,
    getVideoById,
    getVideoUrl,
    isStaticVideo,
    updateVideo,
    validateVideoDesc,
} from "../services/videoService.js";
import { addComment, getComments } from "../services/commentService.js";
import {
    addVideoToChannel,
    getUserChannels,
} from "../services/userChannelService.js";
import { DeleteModal } from "../components/DeleteModal.js";
import { BasePage } from "./BasePage.js";

export class VideoPage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const params = new URLSearchParams(window.location.search);
        const id = params.get("id");
        const errEl = qs("#videoPageErr");
        const mainEl = qs("#videoPageMain");
        const player = qs("#videoPlayer");
        const titleView = qs("#videoTitleView");
        const descView = qs("#videoDescView");
        const titleIn = qs("#videoTitleIn");
        const descIn = qs("#videoDescIn");
        const viewBlock = qs("#videoView");
        const editForm = qs("#videoEditForm");
        const btnEdit = qs("#vBtnEdit");
        const btnSave = qs("#vBtnSave");
        const btnDel = qs("#vBtnDel");
        const btnCancel = qs("#vBtnCancel");
        const channelSelect = qs("#vChannelSelect");
        const titleFieldErr = qs("#videoTitleFieldErr");
        const descFieldErr = qs("#videoDescFieldErr");
        const commentList = qs("#commentList");
        const commentEmpty = qs("#commentEmpty");
        const commentForm = qs("#commentForm");
        const commentIn = qs("#commentIn");
        const commentErr = qs("#commentErr");
        const isStatic = id ? isStaticVideo(id) : false;

        const showErr = (msg) => {
            if (mainEl) mainEl.hidden = true;
            if (errEl) {
                errEl.hidden = false;
                errEl.innerHTML = `<p>${msg}</p><p><a class="errLink" href="${HTML.home}">На главную</a></p>`;
            }
        };

        const fillChannelSelect = () => {
            if (!channelSelect) return;
            channelSelect.innerHTML = "";
            channelSelect.appendChild(
                Object.assign(document.createElement("option"), { value: "", textContent: MSG.addToChannel })
            );
            getUserChannels().forEach((ch) => {
                const opt = document.createElement("option");
                opt.value = ch.id;
                opt.textContent = ch.name;
                channelSelect.appendChild(opt);
            });
            channelSelect.onchange = () => {
                if (!channelSelect.value) return;
                addVideoToChannel(id, channelSelect.value);
                channelSelect.value = "";
            };
        };

        const renderComments = () => {
            if (!commentList) return;
            const items = getComments(id);
            clear(commentList);
            if (commentEmpty) commentEmpty.hidden = items.length > 0;
            items.forEach((c) => {
                const li = el("li", "commentItem");
                const meta = el("time", "commentMeta", { datetime: new Date(c.addedAt).toISOString() });
                meta.textContent = formatDate(c.addedAt);
                const text = el("p", "commentText", { text: c.text });
                li.append(meta, text);
                commentList.appendChild(li);
            });
        };

        if (!id) {
            showErr(MSG.videoMissing);
            return;
        }
        const v = getVideoById(id);
        if (!v) {
            showErr(MSG.videoSessionExpired);
            return;
        }
        const url = getVideoUrl(id);
        if (!url) {
            showErr(MSG.videoFileMissing);
            return;
        }

        let snapshot = null;

        const syncView = () => {
            if (titleView) titleView.textContent = v.title;
            if (descView) descView.textContent = v.description || "";
            if (titleIn) titleIn.value = v.title;
            if (descIn) descIn.value = v.description || "";
            document.title = `${v.title} — Story Vault`;
        };

        const clearFieldErr = () => {
            if (titleFieldErr) titleFieldErr.textContent = "";
            if (descFieldErr) descFieldErr.textContent = "";
            titleIn?.classList.remove("fieldIn--err");
            descIn?.classList.remove("fieldIn--err");
        };

        const setEdit = (on) => {
            if (viewBlock) viewBlock.hidden = on;
            if (editForm) editForm.hidden = !on;
            if (btnEdit) btnEdit.hidden = on || isStatic;
            if (btnDel) btnDel.hidden = on || isStatic;
            if (channelSelect) channelSelect.hidden = on || isStatic;
            if (!on) clearFieldErr();
        };

        if (player) {
            player.src = url;
            player.controls = true;
        }
        syncView();
        setEdit(false);
        if (mainEl) mainEl.hidden = false;
        if (errEl) errEl.hidden = true;
        if (!isStatic) fillChannelSelect();
        else if (channelSelect) channelSelect.hidden = true;

        renderComments();

        commentForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            if (commentErr) commentErr.textContent = "";
            commentIn?.classList.remove("fieldIn--err");
            const res = addComment(id, commentIn?.value || "");
            if (!res.ok) {
                if (commentErr) commentErr.textContent = res.error || "";
                commentIn?.classList.add("fieldIn--err");
                return;
            }
            if (commentIn) commentIn.value = "";
            renderComments();
        });

        titleIn?.addEventListener("input", () => {
            if (titleIn.value.trim()) clearFieldErr();
        });

        btnEdit?.addEventListener("click", () => {
            snapshot = { title: v.title, description: v.description };
            syncView();
            clearFieldErr();
            setEdit(true);
        });

        btnSave?.addEventListener("click", () => {
            clearFieldErr();
            const t = titleIn?.value.trim() || "";
            if (!t) {
                if (titleFieldErr) titleFieldErr.textContent = MSG.titleRequired;
                titleIn?.classList.add("fieldIn--err");
                return;
            }
            const descCheck = validateVideoDesc(descIn?.value || "");
            if (!descCheck.ok) {
                if (descFieldErr) descFieldErr.textContent = descCheck.error;
                descIn?.classList.add("fieldIn--err");
                return;
            }
            if (!updateVideo(id, t, descCheck.value)) return;
            syncView();
            setEdit(false);
            snapshot = null;
        });

        editForm?.addEventListener("submit", (e) => {
            e.preventDefault();
            btnSave?.click();
        });

        btnCancel?.addEventListener("click", () => {
            if (snapshot) {
                v.title = snapshot.title;
                v.description = snapshot.description;
            }
            syncView();
            setEdit(false);
            snapshot = null;
        });

        if (!isStatic) {
            const modal = new DeleteModal({
                modal: "#vDelModal",
                bg: "#vDelModalBg",
                yes: "#vDelModalYes",
                no: "#vDelModalNo",
            });
            modal.bind((close) => {
                deleteVideo(id).then(() => {
                    window.location.href = HTML.home;
                });
                close();
            });
            btnDel?.addEventListener("click", () => modal.open());
        }
    }
}
