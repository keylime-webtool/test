import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import type { Page } from "playwright";
import { loadEnvironment } from "../config/env.js";

interface TestUser {
  readonly id: string;
  readonly name: string;
  readonly preferredUsername: string;
  readonly email: string;
  readonly role: string;
}

const TEST_USERS: Record<string, TestUser> = {
  viewer: {
    id: "test-viewer-001",
    name: "Test Viewer",
    preferredUsername: "testviewer",
    email: "viewer@test.keylime.dev",
    role: "viewer",
  },
  operator: {
    id: "test-operator-001",
    name: "Test Operator",
    preferredUsername: "testoperator",
    email: "operator@test.keylime.dev",
    role: "operator",
  },
  admin: {
    id: "test-admin-001",
    name: "Test Admin",
    preferredUsername: "testadmin",
    email: "admin@test.keylime.dev",
    role: "admin",
  },
};

/**
 * Mints an HS256 JWT that satisfies both consumers:
 * - the Rust backend (sub, role, iat, exp, session_id, tenant_id —
 *   auth/jwt.rs Claims)
 * - the frontend (sub, role, exp + optional name/preferred_username/email —
 *   auth/jwt.ts client-side decode)
 *
 * The session_id is UNIQUE per minted token: SR-011 revocation is keyed
 * by session_id, so reusing one across scenarios would let a logout test
 * revoke every later token of that role against a shared backend.
 *
 * The backend must be started with JWT_SECRET matching the test
 * environment (see README).
 */
export function generateTestToken(role: string): string {
  const user = TEST_USERS[role] ?? TEST_USERS["operator"]!;
  const env = loadEnvironment();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      preferred_username: user.preferredUsername,
      email: user.email,
      session_id: `test-session-${randomUUID()}`,
      tenant_id: "default",
    },
    env.jwtSecret,
    { expiresIn: env.jwtTtlSeconds },
  );
}

/**
 * Injects the OIDC session into the SPA (sessionStorage `access_token`,
 * auth/session.ts). Applies before any application script runs so the
 * SPA boots already authenticated — no /login round-trip needed.
 *
 * The `/api/auth/refresh` route is pinned to answer with the SAME token:
 * the backend rotates sessions on every refresh (SR-010), so the SPA's
 * boot-time validation refresh would revoke the injected token while
 * concurrent React Query requests still carry it, cascading 401s into a
 * login redirect. Rotation semantics themselves are covered by the API
 * profile (features/api/api-auth.feature).
 */
export async function injectAuthToken(page: Page, role: string): Promise<void> {
  const token = generateTestToken(role);
  await page.addInitScript((token: string) => {
    sessionStorage.setItem("access_token", token);
  }, token);

  await page.route("**/api/auth/refresh", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: { access_token: token, expires_in: 900 },
        error: null,
        timestamp: new Date().toISOString(),
        request_id: "e2e-pinned-session",
      }),
    });
  });
}

export function getTestUser(role: string): TestUser {
  return TEST_USERS[role] ?? TEST_USERS["operator"]!;
}
