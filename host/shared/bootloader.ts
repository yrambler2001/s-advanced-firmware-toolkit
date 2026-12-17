import { appAddress } from "./constants.ts";
import { ProtocolError } from "./errors.ts";
import { UsbSession } from "./session.ts";

export class Bootloader extends UsbSession {
    versionReply(reply: string) {
        if (!reply.startsWith("bootloader-app ")) throw new ProtocolError("Expected a bootloader version reply.");
        return reply;
    }

    async startApp() {
        const reply = await this.command(`boot ${appAddress}`);
        if (reply.toLowerCase() !== `ok: starting ${appAddress}`) {
            throw new Error("Unexpected reply. App startup was not confirmed.");
        }
    }
}
