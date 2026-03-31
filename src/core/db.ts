// core/db.ts
import { sql } from "drizzle-orm";
import { db } from "../db";

export const checkDbConnection = async (): Promise<boolean> => {
    try {
        await db.execute(sql`SELECT 1`);
        return true;
    } catch (error) {
        console.error("DB connection failed:", error);
        return false;
    }
};
