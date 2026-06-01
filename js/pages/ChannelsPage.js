import { CHANNELS_PAGE_API_COUNT } from "../data/limits.js";
import { MSG } from "../data/messages.js";
import { qs } from "../utils/dom.js";
import { fetchPopular } from "../services/apiChannelService.js";
import { ChannelSidebar } from "../components/ChannelSidebar.js";
import { clear, el } from "../utils/dom.js";
import { BasePage } from "./BasePage.js";

export class ChannelsPage extends BasePage {
    async init() {
        this.mountSidebar(8);
        const container = qs("#channelsPopularList");
        if (!container) return;

        const load = () => {
            clear(container);
            ChannelSidebar.showSkeleton(container, 3);
            fetchPopular(CHANNELS_PAGE_API_COUNT)
                .then((data) => {
                    ChannelSidebar.removeSkeleton(container);
                    ChannelSidebar.appendApi(container, data.results || []);
                })
                .catch(() => {
                    ChannelSidebar.removeSkeleton(container);
                    ChannelSidebar.setError(container, MSG.channelsListApiError, load);
                });
        };
        load();
    }
}
