import { channelEmailInvalid, channelEmailRequired } from "../data/messages.js";
import { DEFAULT_CH_DESC } from "../data/channels.js";
import { MSG } from "../data/messages.js";
import { HTML } from "../data/routes.js";
import { qs } from "../utils/dom.js";
import { DEFAULT_CHANNEL_DESC, getRawUserFromSession, mapUser } from "../services/apiChannelService.js";
import {
    deleteUserChannel,
    getChannelAvatarUrl,
    getUserChannelById,
    isUserChannelId,
    updateUserChannel,
    validateChannelDesc,
    validateChannelEmail,
} from "../services/userChannelService.js";
import { getVideoById } from "../services/videoService.js";
import { getVideoIdsForChannel } from "../services/userChannelService.js";
import { VideoGrid } from "../components/VideoGrid.js";
import { DeleteModal } from "../components/DeleteModal.js";
import { BasePage } from "./BasePage.js";

export class ChannelPage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const params = new URLSearchParams(window.location.search);
        const uuid = params.get("id");

        if (uuid && isUserChannelId(uuid)) {
            this.initUser(uuid);
            return;
        }
        this.initApi(uuid);
    }

    initUser(channelId) {
        const ch = getUserChannelById(channelId);
        if (!ch) {
            const errEl = qs("#channelErr");
            const loadEl = qs("#channelLoad");
            if (loadEl) loadEl.style.display = "none";
            if (errEl) {
                errEl.style.display = "block";
                errEl.innerHTML = `<p>${MSG.channelNotFound}</p><p><a class="errLink" href="${HTML.channels}">К списку каналов</a></p>`;
            }
            return;
        }

        const loadEl = qs("#channelLoad");
        const errEl = qs("#channelErr");
        const mainEl = qs("#channelMain");
        const avatarEl = qs("#chAvatar");
        const titleView = qs("#chTitleView");
        const emailView = qs("#chEmailView");
        const descView = qs("#chDescView");
        const nameIn = qs("#chName");
        const emailIn = qs("#chEmail");
        const descIn = qs("#chDesc");
        const emailFieldErr = qs("#chEmailFieldErr");
        const descFieldErr = qs("#chDescFieldErr");
        const fileIn = qs("#chAvatarFile");
        const form = qs("#chForm");
        const btnEdit = qs("#btnEdit");
        const btnSave = qs("#btnSave");
        const btnDel = qs("#btnDel");
        const btnCancelEdit = qs("#btnCancelEdit");
        const grid = qs("#chVideoGrid");
        const ownerToolbar = qs("#chOwnerToolbar");

        let pendingAvatar = null;
        let snapshot = null;
        let channel = ch;

        const showMain = () => {
            qs("#channelLoad") && (qs("#channelLoad").style.display = "none");
            if (loadEl) loadEl.style.display = "none";
            if (errEl) {
                errEl.style.display = "none";
                errEl.innerHTML = "";
            }
            if (mainEl) mainEl.style.display = "block";
        };

        const syncViews = () => {
            if (titleView) titleView.textContent = channel.name;
            const email = (channel.email || "").trim();
            if (emailView) {
                if (email) {
                    emailView.textContent = email;
                    emailView.hidden = false;
                } else {
                    emailView.textContent = "";
                    emailView.hidden = true;
                }
            }
            if (descView) descView.textContent = channel.description || DEFAULT_CH_DESC;
            if (avatarEl) {
                avatarEl.src = getChannelAvatarUrl(channelId);
                avatarEl.alt = channel.name;
                avatarEl.hidden = false;
            }
            document.title = `${channel.name} — Story Vault`;
        };

        const syncForm = () => {
            if (nameIn) nameIn.value = channel.name;
            if (emailIn) emailIn.value = channel.email || "";
            if (descIn) descIn.value = channel.description || "";
        };

        const setEditMode = (on) => {
            if (form) form.hidden = !on;
            if (titleView) titleView.hidden = on;
            if (emailView) emailView.hidden = on || !(channel.email || "").trim();
            if (descView) descView.hidden = on;
            if (ownerToolbar) ownerToolbar.hidden = on;
            if (btnSave) btnSave.hidden = !on;
            if (btnCancelEdit) btnCancelEdit.hidden = !on;
        };

        const saveChannel = () => {
            const t = nameIn?.value.trim() || "";
            if (!t) return;
            const emailCheck = validateChannelEmail(emailIn?.value || "");
            if (!emailCheck.ok) {
                if (emailFieldErr) emailFieldErr.textContent = emailCheck.error;
                emailIn?.classList.add("fieldIn--err");
                return;
            }
            if (emailFieldErr) emailFieldErr.textContent = "";
            emailIn?.classList.remove("fieldIn--err");
            const descCheck = validateChannelDesc(descIn?.value || "");
            if (!descCheck.ok) {
                if (descFieldErr) descFieldErr.textContent = descCheck.error;
                descIn?.classList.add("fieldIn--err");
                return;
            }
            if (descFieldErr) descFieldErr.textContent = "";
            descIn?.classList.remove("fieldIn--err");
            const file = fileIn?.files?.[0];
            updateUserChannel(channelId, t, emailCheck.value, descCheck.value, file).then((res) => {
                if (!res.ok) {
                    const msg = res.error || "";
                    if (msg === channelEmailRequired || msg === channelEmailInvalid) {
                        if (emailFieldErr) emailFieldErr.textContent = msg;
                        emailIn?.classList.add("fieldIn--err");
                    } else if (descFieldErr && msg) descFieldErr.textContent = msg;
                    return;
                }
                channel = getUserChannelById(channelId) || channel;
                pendingAvatar = null;
                if (fileIn) fileIn.value = "";
                syncViews();
                setEditMode(false);
                snapshot = null;
            });
        };

        syncForm();
        syncViews();
        setEditMode(false);
        if (ownerToolbar) ownerToolbar.hidden = false;
        showMain();

        if (grid) {
            const ids = getVideoIdsForChannel(channelId);
            const videos = ids.map((id) => getVideoById(id)).filter(Boolean);
            new VideoGrid(grid).render(videos, MSG.channelVideosEmpty);
        }

        fileIn?.addEventListener("change", () => {
            const f = fileIn.files?.[0];
            if (!f?.type?.startsWith("image/")) return;
            const reader = new FileReader();
            reader.onload = () => {
                pendingAvatar = reader.result;
                if (avatarEl) {
                    avatarEl.src = pendingAvatar;
                    avatarEl.hidden = false;
                }
            };
            reader.readAsDataURL(f);
        });

        btnEdit?.addEventListener("click", () => {
            snapshot = { name: channel.name, email: channel.email, description: channel.description };
            syncForm();
            setEditMode(true);
        });
        btnSave?.addEventListener("click", saveChannel);
        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            saveChannel();
        });
        btnCancelEdit?.addEventListener("click", () => {
            if (snapshot) {
                channel.name = snapshot.name;
                channel.email = snapshot.email;
                channel.description = snapshot.description;
            }
            pendingAvatar = null;
            if (fileIn) fileIn.value = "";
            syncForm();
            syncViews();
            setEditMode(false);
            snapshot = null;
        });

        const modal = new DeleteModal({
            modal: "#delModal",
            bg: "#delModalBg",
            yes: "#delModalYes",
            no: "#delModalNo",
        });
        modal.bind((close) => {
            deleteUserChannel(channelId).then((ok) => {
                if (ok) window.location.href = HTML.channels;
            });
            close();
        });
        btnDel?.addEventListener("click", () => modal.open());
    }

    initApi(uuid) {
        const loadEl = qs("#channelLoad");
        const errEl = qs("#channelErr");
        const mainEl = qs("#channelMain");
        const avatarEl = qs("#chAvatar");
        const titleView = qs("#chTitleView");
        const emailView = qs("#chEmailView");
        const descView = qs("#chDescView");
        const ownerToolbar = qs("#chOwnerToolbar");
        const grid = qs("#chVideoGrid");

        const showErr = (msg) => {
            if (loadEl) loadEl.style.display = "none";
            if (mainEl) mainEl.style.display = "none";
            if (errEl) {
                errEl.style.display = "block";
                errEl.innerHTML = `<p>${msg}</p><p><a class="errLink" href="${HTML.channels}">К списку каналов</a></p>`;
            }
        };

        const showMain = () => {
            qs("#channelLoad") && (qs("#channelLoad").style.display = "none");
            if (loadEl) loadEl.style.display = "none";
            if (errEl) {
                errEl.style.display = "none";
                errEl.innerHTML = "";
            }
            if (mainEl) mainEl.style.display = "block";
        };

        if (!uuid) {
            showErr(MSG.channelMissing);
            return;
        }
        const raw = getRawUserFromSession(uuid);
        if (!raw) {
            showErr(MSG.channelNotFound);
            return;
        }

        const u = mapUser(raw);
        const displayName = (u.first + " " + u.last).trim() || "Канал";

        if (ownerToolbar) ownerToolbar.hidden = true;
        if (titleView) titleView.hidden = false;
        if (descView) descView.hidden = false;

        if (titleView) titleView.textContent = displayName;
        const email = (u.email || "").trim();
        if (emailView) {
            if (email) {
                emailView.textContent = email;
                emailView.hidden = false;
            } else {
                emailView.textContent = "";
                emailView.hidden = true;
            }
        }
        if (descView) descView.textContent = DEFAULT_CHANNEL_DESC;
        if (avatarEl) {
            avatarEl.src = u.picture || "";
            avatarEl.alt = displayName;
            avatarEl.hidden = !u.picture;
        }
        document.title = `${displayName} — Story Vault`;

        showMain();

        if (grid) {
            const ids = getVideoIdsForChannel(uuid);
            const videos = ids.map((id) => getVideoById(id)).filter(Boolean);
            new VideoGrid(grid).render(videos, MSG.channelVideosEmpty);
        }
    }
}
