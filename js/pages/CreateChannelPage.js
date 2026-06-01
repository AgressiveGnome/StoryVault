import { DEFAULT_USER_AVATAR } from "../data/channels.js";
import { MSG, channelEmailInvalid, channelEmailRequired } from "../data/messages.js";
import { channelUrl } from "../data/routes.js";
import { qs } from "../utils/dom.js";
import { createUserChannel, validateChannelEmail } from "../services/userChannelService.js";
import { BasePage } from "./BasePage.js";

export class CreateChannelPage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const form = qs("#chCreateForm");
        const nameIn = qs("#chNameIn");
        const emailIn = qs("#chEmailIn");
        const descIn = qs("#chDescIn");
        const fileIn = qs("#chAvatarIn");
        const nameErr = qs("#chNameErr");
        const emailErr = qs("#chEmailErr");
        const descErr = qs("#chDescErr");
        const preview = qs("#chAvatarPreview");

        if (!form) return;

        if (preview) {
            preview.src = DEFAULT_USER_AVATAR;
            preview.hidden = false;
        }

        const clearErr = () => {
            if (nameErr) nameErr.textContent = "";
            if (emailErr) emailErr.textContent = "";
            if (descErr) descErr.textContent = "";
            nameIn?.classList.remove("fieldIn--err");
            emailIn?.classList.remove("fieldIn--err");
            descIn?.classList.remove("fieldIn--err");
        };

        fileIn?.addEventListener("change", () => {
            const f = fileIn.files?.[0];
            if (!f || !preview) return;
            const reader = new FileReader();
            reader.onload = () => {
                preview.src = reader.result;
                preview.hidden = false;
            };
            reader.readAsDataURL(f);
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            clearErr();
            const name = nameIn?.value.trim() || "";
            const email = emailIn?.value || "";
            const desc = descIn?.value || "";
            const file = fileIn?.files?.[0];

            if (!name) {
                if (nameErr) nameErr.textContent = MSG.titleRequired;
                nameIn?.classList.add("fieldIn--err");
                return;
            }

            const emailCheck = validateChannelEmail(email);
            if (!emailCheck.ok) {
                if (emailErr) emailErr.textContent = emailCheck.error;
                emailIn?.classList.add("fieldIn--err");
                return;
            }

            createUserChannel(name, emailCheck.value, desc, file)
                .then((res) => {
                    if (!res.ok) {
                        const msg = res.error || "Ошибка";
                        if (msg === channelEmailRequired || msg === channelEmailInvalid) {
                            if (emailErr) emailErr.textContent = msg;
                            emailIn?.classList.add("fieldIn--err");
                        } else if (msg.indexOf("Описание") === 0) {
                            if (descErr) descErr.textContent = msg;
                            descIn?.classList.add("fieldIn--err");
                        } else if (nameErr) nameErr.textContent = msg;
                        return;
                    }
                    window.location.href = channelUrl(res.channel.id);
                })
                .catch(() => {
                    if (nameErr) nameErr.textContent = MSG.saveFailed;
                });
        });
    }
}
