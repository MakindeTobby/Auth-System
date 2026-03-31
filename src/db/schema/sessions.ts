import {
    index,
    pgEnum,
    pgTable,
    text,
    timestamp,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { users } from "./users";
import { riskLevelEnum } from "./enums";

export const platformEnum = pgEnum("platform", ["web", "ios", "android"]);

export const sessions = pgTable(
    "sessions",
    {
        id: uuid("id").defaultRandom().primaryKey(),

        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),

        refreshJti: text("refresh_jti").notNull().unique(),

        userAgent: text("user_agent"),
        ip: text("ip"),
        deviceId: varchar("device_id", { length: 255 }),
        deviceName: varchar("device_name", { length: 255 }),
        platform: platformEnum("platform").default("web").notNull(),

        riskLevel: riskLevelEnum("risk_level").notNull(),

        verifiedAt: timestamp("verified_at", { withTimezone: true }),
        verificationTokenHash: text("verification_token_hash"),
        verificationExpiresAt: timestamp("verification_expires_at", {
            withTimezone: true,
        }),

        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        revokedAt: timestamp("revoked_at", { withTimezone: true }),

        createdAt: timestamp("created_at", { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => ({
        userIdIdx: index("sessions_user_id_idx").on(table.userId),
        expiresAtIdx: index("sessions_expires_at_idx").on(table.expiresAt),
    })
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, {
        fields: [sessions.userId],
        references: [users.id],
    }),
}));