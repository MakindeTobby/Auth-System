import { z } from "zod";

export const registerSchema = z.object({
    email: z.email(),
    password: z.string().min(8).max(70),
    name: z.string().min(1).max(80),
}).strict();
export const verifyEmailSchema = z.object({
    token: z.string().min(1),
});
export const resendVerificationSchema = z.object({
    email: z.email(),
});
export type RegisterPayload = z.infer<typeof registerSchema>;
export type VerifyEmailPayload = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationPayload = z.infer<typeof resendVerificationSchema>;