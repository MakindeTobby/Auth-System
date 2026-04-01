
import { users } from "../../db/schema";
import { db } from "../../db";
import { and, eq, gt } from "drizzle-orm";

export const findUserByEmail = async (email: string) => {
    return db.query.users.findFirst({
        where: eq(users.email, email),
    });
};

export const createUser = async (data: {
    email: string;
    passwordHash: string;
    name: string;
}) => {
    const [user] = await db.insert(users).values(data).returning()
    return user
}

export async function findValidEmailVerificationUser(hash: string) {
    return db.query.users.findFirst({
        where: and(
            eq(users.emailVerifyTokenHash, hash),
            gt(users.emailVerifyExpiresAt, new Date())
        ),
    });
}
export function markEmailAsVerified(userId: string) {
    return db
        .update(users)
        .set({
            emailVerified: true,
            emailVerifiedAt: new Date(),
            emailVerifyTokenHash: null,
            emailVerifyExpiresAt: null,
        })
        .where(eq(users.id, userId));
}

export function updateEmailVerificationToken(userId: string, hash: string, expiresAt: Date) {
    return db
        .update(users)
        .set({
            emailVerifyTokenHash: hash,
            emailVerifyExpiresAt: expiresAt,
        })
        .where(eq(users.id, userId));
}
