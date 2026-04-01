import express from "express";
import { errorHandler } from "./core/errors";
import cookieParser from "cookie-parser";
import healthRoutes from "./modules/health/health.route";
import authRoutes from "./modules/auth/auth.routes";
export const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());
app.use("/health", healthRoutes);
app.use("/auth", authRoutes);

app.use(errorHandler);
