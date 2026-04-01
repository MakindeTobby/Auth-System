import e, { Router } from "express";
import { registerController, resendVerificationController, verifyEmailController } from "./auth.controller";


export const authRouter = Router();

authRouter.post("/register", registerController);
authRouter.post("/verify-email", verifyEmailController);
authRouter.post(
    "/resend-verification",
    resendVerificationController
);

export default authRouter;