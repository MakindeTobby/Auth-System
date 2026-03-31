import { z } from "zod";
import dotenv from "dotenv";
dotenv.config();

const envParams = z.object({
    NODE_ENV: z.enum(["development", "production"]).default("development"),
    PORT: z.string().default("4000"),
    DATABASE_URL: z.string().min(1),
    JWT_ACCESS_SECRET: z.string().min(16),
    JWT_REFRESH_SECRET: z.string().min(16),
    FRONTEND_URL: z.string().default("localhost:3000"),
});

export const config = envParams.parse(process.env);
