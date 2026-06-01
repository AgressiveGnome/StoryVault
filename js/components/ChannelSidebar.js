import { MSG } from "../data/messages.js";
import { CHANNEL_SKELETON_ROWS } from "../data/limits.js";
import { createChannelUrl, channelUrl } from "../data/routes.js";
import { fetchPopular, mapUser, saveUsersForChannelPage } from "../services/apiChannelService.js";
import {
    getChannelAvatarUrl,
    getUserChannels,
    isSidebarChannelsList,
    resolveSidebarApiCount,
} from "../services/userChannelService.js";
import { clear, el } from "../utils/dom.js";

export class ChannelSidebar {
    static showSkeleton(container, rows = CHANNEL_SKELETON_ROWS) {
        ChannelSidebar.removeSkeleton(container);
        const wrap = el("div", "channelsSkeleton", { "aria-hidden": "true" });
        Array.from({ length: rows }).forEach(() => wrap.appendChild(el("div", "channelSkel")));
        container.appendChild(wrap);
    }

    static removeSkeleton(container) {
        container?.querySelector(".channelsSkeleton")?.remove();
    }

    static setError(container, message, onRetry) {
        let block = container.querySelector(".apiErr");
        if (!block) {
            block = el("div", "apiErr");
            container.insertBefore(block, container.firstChild);
        }
        clear(block);
        block.appendChild(el("p", "apiErrText", { text: message }));
        if (onRetry) {
            const btn = el("button", "apiRetry", { type: "button", text: "Повторить" });
            btn.addEventListener("click", onRetry);
            block.appendChild(btn);
        }
        block.style.display = "block";
    }

    static clearError(container) {
        const block = container?.querySelector(".apiErr");
        if (block) block.style.display = "none";
    }

    static renderCreateBtn(container) {
        container.appendChild(
            el("a", "chBtn chBtnLink chBtnCreate", {
                href: createChannelUrl,
                text: MSG.createChannel,
            })
        );
    }

    static renderUserItem(container, ch) {
        const a = el("a", "chBtn chBtnLink", { href: channelUrl(ch.id) });
        const img = el("img", "chBtnImg", { src: getChannelAvatarUrl(ch.id), alt: "" });
        a.append(img, el("span", "", { text: ch.name }));
        container.appendChild(a);
    }

    static appendApi(container, results) {
        saveUsersForChannelPage(results);
        results.forEach((raw) => {
            const u = mapUser(raw);
            if (!u.uuid) return;
            const a = el("a", "popularLink", { href: channelUrl(u.uuid) });
            a.append(
                el("img", "popularImg", { src: u.picture, alt: "" }),
                el("span", "popularName", { text: (u.first + " " + u.last).trim() || "Канал" })
            );
            container.appendChild(a);
        });
    }

    static load(container, apiCount = 8) {
        if (!container) return;
        if (isSidebarChannelsList(container)) container.classList.add("popularBox--scroll");
        ChannelSidebar.clearError(container);

        const count = resolveSidebarApiCount(apiCount, container);
        const retry = () => ChannelSidebar.load(container, apiCount);

        clear(container);
        ChannelSidebar.renderCreateBtn(container);
        getUserChannels().forEach((ch) => ChannelSidebar.renderUserItem(container, ch));

        ChannelSidebar.showSkeleton(container);
        fetchPopular(count)
            .then((data) => {
                ChannelSidebar.removeSkeleton(container);
                const results = (data.results || []).slice(0, count);
                ChannelSidebar.appendApi(container, results);
            })
            .catch(() => {
                ChannelSidebar.removeSkeleton(container);
                ChannelSidebar.setError(container, MSG.channelsApiError, retry);
            });
    }
}
