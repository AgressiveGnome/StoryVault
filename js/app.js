import { PAGE_IDS } from "./data/routes.js";
import * as videoService from "./services/videoService.js";
import * as userChannelService from "./services/userChannelService.js";
import { HomePage } from "./pages/HomePage.js";
import { CreateVideoPage } from "./pages/CreateVideoPage.js";
import { VideoPage } from "./pages/VideoPage.js";
import { ChannelsPage } from "./pages/ChannelsPage.js";
import { ChannelPage } from "./pages/ChannelPage.js";
import { CreateChannelPage } from "./pages/CreateChannelPage.js";

const PAGES = {
    [PAGE_IDS.home]: HomePage,
    [PAGE_IDS.create]: CreateVideoPage,
    [PAGE_IDS.video]: VideoPage,
    [PAGE_IDS.channels]: ChannelsPage,
    [PAGE_IDS.channel]: ChannelPage,
    [PAGE_IDS.createChannel]: CreateChannelPage,
};

async function bootstrap() {
    const pageId = document.body.dataset.page;
    const PageClass = PAGES[pageId];
    if (!PageClass) return;

    await Promise.all([videoService.ready(), userChannelService.ready()]);
    const page = new PageClass(pageId);
    await page.init();
}

bootstrap();
