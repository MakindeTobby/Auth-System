import { Request, Response } from "express";
import { registerSchema, resendVerificationSchema, verifyEmailSchema } from "./auth.schema";
import { AppError } from "../../core/errors";
import { registerUser, resendVerificationEmail, verifyEmail } from "./auth.service";

export async function registerController(req: Request, res: Response) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        const formatted = parsed.error.flatten();

        throw new AppError(
            "Validation failed",
            400,
            formatted.fieldErrors
        );
    }
    const { message } = await registerUser(parsed.data);
    res.status(201).json({ message });

}
export async function verifyEmailController(req: Request, res: Response) {
    const parsed = verifyEmailSchema.safeParse(req.body);

    if (!parsed.success) {
        const formatted = parsed.error.flatten();
        throw new AppError("Invalid input", 400, formatted.fieldErrors);
    }

    const result = await verifyEmail(parsed.data);

    res.json(result);
}

export async function resendVerificationController(req: Request, res: Response) {
    const parsed = resendVerificationSchema.safeParse(req.body);

    if (!parsed.success) {
        const formatted = parsed.error.flatten();
        throw new AppError("Invalid input", 400, formatted.fieldErrors);
    }

    const result = await resendVerificationEmail(parsed.data);

    res.json(result);
}