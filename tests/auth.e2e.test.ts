import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { db } from "../src/db";
import { users, sessions } from "../src/db/schema";
import argon2 from "argon2";

let accessToken: string;
let refreshCookie: string;
let adminAccessToken: string;

describe("Auth System (E2E)", () => {
  beforeAll(async () => {
    // Clean DB
    await db.delete(sessions);
    await db.delete(users);

    // Create admin user directly
    const hash = await argon2.hash("adminpassword");

    await db.insert(users).values({
      id: "admin-id",
      email: "admin@test.com",
      passwordHash: hash,
      role: "ADMIN",
    });
  });

  afterAll(async () => {
    await db.delete(sessions);
    await db.delete(users);
  });

  it("registers a user", async () => {
    const res = await request(app).post("/auth/register").send({
      email: "user@test.com",
      password: "password123",
      name: "User",
    });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("user@test.com");
    expect(res.body.access).toBeDefined();

    refreshCookie = res.headers["set-cookie"][0];
  });

  it("rejects extra fields on register", async () => {
    const res = await request(app).post("/auth/register").send({
      email: "evil@test.com",
      password: "password123",
      role: "ADMIN",
    });

    expect(res.status).toBe(400);
  });

  it("logs in user", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "user@test.com",
      password: "password123",
    });

    expect(res.status).toBe(200);
    accessToken = res.body.access;
    refreshCookie = res.headers["set-cookie"][0];
  });

  it("refreshes token", async () => {
    const res = await request(app).post("/auth/refresh").set("Cookie", refreshCookie);

    expect(res.status).toBe(200);
    expect(res.body.access).toBeDefined();
    refreshCookie = res.headers["set-cookie"][0];
  });

  it("gets /users/me", async () => {
    const res = await request(app).get("/users/me").set("Authorization", `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe("user@test.com");
  });

  it("denies admin route for non-admin", async () => {
    const res = await request(app)
      .get("/users/admin/users")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(res.status).toBe(403);
  });

  it("allows admin to list users", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "admin@test.com",
      password: "adminpassword",
    });

    adminAccessToken = res.body.access;

    const usersRes = await request(app)
      .get("/users/admin/users")
      .set("Authorization", `Bearer ${adminAccessToken}`);

    expect(usersRes.status).toBe(200);
    expect(usersRes.body.length).toBeGreaterThan(0);
  });

  it("logs out user", async () => {
    const res = await request(app).post("/auth/logout").set("Cookie", refreshCookie);

    expect(res.status).toBe(204);
  });
});
