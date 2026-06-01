import { qs } from "../utils/dom.js";

export class DeleteModal {
    constructor(ids) {
        this.modal = qs(ids.modal);
        this.bg = qs(ids.bg);
        this.yes = qs(ids.yes);
        this.no = qs(ids.no);
    }

    bind(onConfirm) {
        const close = () => {
            if (this.modal) this.modal.hidden = true;
        };
        this.no?.addEventListener("click", close);
        this.bg?.addEventListener("click", close);
        this.yes?.addEventListener("click", () => onConfirm(close));
    }

    open() {
        if (this.modal) this.modal.hidden = false;
    }
}
