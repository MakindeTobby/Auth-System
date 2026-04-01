
import crypto from "crypto";

export function generateEmailVerificationToken() {
    const raw = crypto.randomBytes(32).toString("hex");
    const hash = crypto.createHash("sha256").update(raw).digest("hex");

    return {
        raw,
        hash,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 min
    };
}
