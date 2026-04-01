// db/schema/enums.ts
import { pgEnum } from "drizzle-orm/pg-core";


export const riskLevelEnum = pgEnum("risk_level", ["LOW", "MEDIUM", "HIGH"]);
export const roleEnum = pgEnum("role", ["ADMIN", "CUSTOMER"]);
