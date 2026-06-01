export const PAGE_IDS = {
    home: "home",
    create: "create",
    video: "video",
    channels: "channels",
    channel: "channel",
    createChannel: "createChannel",
};

export const HTML = {
    home: "HomePage.html",
    create: "Create.html",
    video: "Video.html",
    channels: "Channels.html",
    channel: "Channel.html",
    createChannel: "CreateChannel.html",
};

export const channelUrl = (id) => `${HTML.channel}?id=${encodeURIComponent(id)}`;
export const videoUrl = (id) => `${HTML.video}?id=${encodeURIComponent(id)}`;
export const createChannelUrl = HTML.createChannel;
