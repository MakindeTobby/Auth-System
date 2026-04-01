import argon2 from "argon2";
import crypto from "node:crypto";
import { AppError } from "../../core/errors";
import { createUser, findUserByEmail, findValidEmailVerificationUser, markEmailAsVerified, updateEmailVerificationToken } from "./auth.repo";
import { RegisterPayload, ResendVerificationPayload, VerifyEmailPayload } from "./auth.schema";
import { generateEmailVerificationToken } from "../../core/token";
import { db } from "../../db";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "../../core/email";
import { config } from "../../core/config";


// Registration service
export async function registerUser(payload: RegisterPayload) {
    const existing = await findUserByEmail(payload.email);
    if (existing) throw new AppError("Email already exist", 409);
    const passwordHash = await argon2.hash(payload.password);
    const user = await createUser({
        email: payload.email,
        passwordHash,
        name: payload.name
    })

    const { raw, hash, expiresAt } = generateEmailVerificationToken();
    await db.update(users).set({
        emailVerifyTokenHash: hash,
        emailVerifyExpiresAt: expiresAt,
    }).where(eq(users.id, user.id))

    sendEmail(
        user.email,
        "Verify your email",
        `
      <h2>Welcome 👋</h2>
      <p>Please verify your email to continue.</p>
      <a href="${config.FRONTEND_URL}/verify-email?token=${raw}">
        Verify Email
      </a>
    `
    ).catch((err) => {
        console.error("Email failed:", err);
    });
    return {
        message: "User registered successfully. Please check your email to verify your account."
    }

}


// Verify email service

export async function verifyEmail(payload: VerifyEmailPayload) {
    const hash = crypto
        .createHash("sha256")
        .update(payload.token)
        .digest("hex");
    const user = await findValidEmailVerificationUser(hash);

    if (!user) {
        throw new AppError("Invalid or expired token", 400);
    }

    await markEmailAsVerified(user.id);

    return {
        message: "Email verified successfully",
    };
}

export async function resendVerificationEmail(payload: ResendVerificationPayload) {
    const user = await findUserByEmail(payload.email);

    // Security: never reveal existence as observed in cloudinary auth flow
    if (!user) {
        return { message: "If the email exists, a verification link was sent" };
    }

    if (user.emailVerified) {
        return { message: "Email already verified" };
    }

    const { raw, hash, expiresAt } = generateEmailVerificationToken();

    await updateEmailVerificationToken(user.id, hash, expiresAt);

    sendEmail(
        user.email,
        "Verify your email",
        `
      <p>Click below to verify your email:</p>
      <a href="${config.FRONTEND_URL}/verify-email?token=${raw}">
        Verify Email
      </a>
      <p>This link expires in 30 minutes.</p>
    `
    );

    return {
        message: "If the email exists, a verification link was sent",
    };
}
