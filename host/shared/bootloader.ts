import { appAddress } from "./constants.ts";
import { ProtocolError, UsbError } from "./errors.ts";
import { UsbSession } from "./session.ts";
import { ERROR_WORDS } from "./words.ts";

export class Bootloader extends UsbSession {
    versionReply(reply: string) {
        if (!reply.startsWith("bootloader-app ")) throw new ProtocolError(ERROR_WORDS.bootloaderVersionReply());
        return reply;
    }

    async startApp() {
        const reply = await this.command(`boot ${appAddress}`);
        if (reply.toLowerCase() !== `ok: starting ${appAddress}`) {
            throw new UsbError(ERROR_WORDS.bootloaderStartUnconfirmed());
        }
    }
}
