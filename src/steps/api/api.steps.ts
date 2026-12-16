import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { generateTestToken } from "../../fixtures/auth.fixture.js";

type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/**
 * Resolves a JSON path against a parsed body: "data.items[0].id",
 * "items", "error.code". Returns undefined when any segment is missing.
 */
function resolvePath(root: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((current: unknown, segment: string) => {
      if (current === null || current === undefined) return undefined;
      const indexMatch = /^(\w+)?\[([0-9]+)\]$/.exec(segment);
      if (indexMatch) {
        const key = indexMatch[1];
        const array = key
          ? (current as Record<string, unknown>)[key]
          : current;
        if (!Array.isArray(array)) return undefined;
        return array[parseInt(indexMatch[2]!, 10)];
      }
      return (current as Record<string, unknown>)[segment];
    }, root);
}

async function sendRequest(
  world: CustomWorld,
  method: Method,
  url: string,
  role?: string,
  body?: string,
): Promise<void> {
  // Substitute {stored} placeholders captured by earlier steps.
  const resolvedUrl = url.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, name: string) => {
    const value = world.storedData[name];
    if (value === undefined) {
      throw new Error(`No stored value for placeholder {${name}}`);
    }
    return value;
  });

  const headers: Record<string, string> = {};
  if (role) {
    world.authToken = generateTestToken(role);
    headers["Authorization"] = `Bearer ${world.authToken}`;
  } else {
    world.authToken = undefined;
  }
  world.currentRole = role ?? "";

  const options: {
    headers: Record<string, string>;
    data?: string;
  } = { headers };
  if (body !== undefined && method !== "GET") {
    headers["Content-Type"] = "application/json";
    options.data = body;
  }

  const response = await world.apiContext.fetch(resolvedUrl, { method, ...options });
  world.lastApiStatus = response.status();
  world.lastApiContentType = response.headers()["content-type"] ?? "";
  world.lastApiBodyText = await response.text();
  try {
    world.lastApiResponse = JSON.parse(world.lastApiBodyText);
  } catch {
    world.lastApiResponse = undefined;
  }
}

function parsedBody(world: CustomWorld): Record<string, unknown> {
  const body = world.lastApiResponse;
  if (body === undefined) {
    throw new Error(
      `Expected a JSON response body (status ${world.lastApiStatus}, ` +
        `content-type "${world.lastApiContentType}")`,
    );
  }
  return body as Record<string, unknown>;
}

/** Validates a role name coming from a {string} step argument (SR-003). */
function assertRole(role: string): string {
  if (!["viewer", "operator", "admin"].includes(role)) {
    throw new Error(`Unknown role: ${role}`);
  }
  return role;
}

When(
  "the client sends {httpMethod} {string}",
  async function (this: CustomWorld, method: string, url: string) {
    await sendRequest(this, method as Method, url);
  },
);

When(
  "the client sends {httpMethod} {string} authenticated as {string}",
  async function (
    this: CustomWorld,
    method: string,
    url: string,
    role: string,
  ) {
    await sendRequest(this, method as Method, url, assertRole(role));
  },
);

When(
  "the client sends {httpMethod} {string} with JSON body:",
  async function (this: CustomWorld, method: string, url: string, body: string) {
    await sendRequest(this, method as Method, url, undefined, body);
  },
);

When(
  "the client sends {httpMethod} {string} authenticated as {string} with JSON body:",
  async function (
    this: CustomWorld,
    method: string,
    url: string,
    role: string,
    body: string,
  ) {
    await sendRequest(this, method as Method, url, assertRole(role), body);
  },
);

Then(
  "the response status MUST be {int}",
  async function (this: CustomWorld, status: number) {
    expect(this.lastApiStatus).toBe(status);
  },
);

Then(
  "the response status MUST NOT be {int}",
  async function (this: CustomWorld, status: number) {
    expect(this.lastApiStatus).not.toBe(status);
  },
);

Then(
  "the response MUST match the standard envelope",
  async function (this: CustomWorld) {
    const body = parsedBody(this);
    expect(body["success"]).toBeDefined();
    expect(body["data"]).toBeDefined();
    expect(body["error"]).toBeDefined();
    expect(typeof body["timestamp"]).toBe("string");
    expect(typeof body["request_id"]).toBe("string");
  },
);

Then(
  "the response data MUST match the standard pagination envelope",
  async function (this: CustomWorld) {
    const data = parsedBody(this)["data"] as Record<string, unknown>;
    expect(data).toBeDefined();
    expect(Array.isArray(data["items"])).toBe(true);
    expect(typeof data["page"]).toBe("number");
    expect(typeof data["page_size"]).toBe("number");
    expect(typeof data["total_items"]).toBe("number");
    expect(typeof data["total_pages"]).toBe("number");
  },
);

Then(
  "the response MUST contain {string} equal to true",
  async function (this: CustomWorld, field: string) {
    const body = parsedBody(this);
    expect(body[field]).toBe(true);
  },
);

Then(
  "the response MUST contain a {string} object",
  async function (this: CustomWorld, field: string) {
    const body = parsedBody(this);
    expect(body[field]).toBeDefined();
    expect(typeof body[field]).toBe("object");
    expect(body[field]).not.toBeNull();
  },
);

Then(
  "the response MUST contain a {string} string",
  async function (this: CustomWorld, field: string) {
    const body = parsedBody(this);
    expect(body[field]).toBeDefined();
    expect(typeof body[field]).toBe("string");
  },
);

Then(
  "the response MUST contain a {string} number",
  async function (this: CustomWorld, field: string) {
    const body = parsedBody(this);
    expect(typeof body[field]).toBe("number");
  },
);

Then(
  "the response data MUST contain {string}",
  async function (this: CustomWorld, field: string) {
    const data = parsedBody(this)["data"] as Record<string, unknown>;
    expect(data).toBeDefined();
    expect(data[field]).toBeDefined();
  },
);

Then(
  "the response data MUST contain {string} as an array",
  async function (this: CustomWorld, field: string) {
    const data = parsedBody(this)["data"] as Record<string, unknown>;
    expect(data).toBeDefined();
    expect(Array.isArray(data[field])).toBe(true);
  },
);

Then(
  "the response data {string} MUST have at least {int} entry",
  async function (this: CustomWorld, field: string, minEntries: number) {
    const data = parsedBody(this)["data"] as Record<string, unknown>;
    expect(data).toBeDefined();
    const array = data[field] as unknown[];
    expect(Array.isArray(array)).toBe(true);
    expect(array.length).toBeGreaterThanOrEqual(minEntries);
  },
);

Then(
  "the response data {string} MUST have at most {int} entries",
  async function (this: CustomWorld, field: string, maxEntries: number) {
    const data = parsedBody(this)["data"] as Record<string, unknown>;
    const array = data[field] as unknown[];
    expect(Array.isArray(array)).toBe(true);
    expect(array.length).toBeLessThanOrEqual(maxEntries);
  },
);

Then(
  "the response data {string} MUST contain {string}",
  async function (this: CustomWorld, path: string, field: string) {
    const value = resolvePath(parsedBody(this)["data"], path);
    expect(value, `Expected ${path} to resolve`).toBeDefined();
    expect((value as Record<string, unknown>)[field]).toBeDefined();
  },
);

Then(
  "the response data {string} MUST be {string}",
  async function (this: CustomWorld, path: string, expected: string) {
    const value = resolvePath(parsedBody(this)["data"], path);
    expect(String(value)).toBe(expected);
  },
);

Then(
  "the response data {string} MUST be at least {int}",
  async function (this: CustomWorld, path: string, minimum: number) {
    const value = resolvePath(parsedBody(this)["data"], path);
    expect(Number(value)).toBeGreaterThanOrEqual(minimum);
  },
);

Then(
  "the response {string} MUST contain {string}",
  async function (this: CustomWorld, path: string, field: string) {
    const value = resolvePath(parsedBody(this), path);
    expect(value, `Expected ${path} to resolve`).toBeDefined();
    expect((value as Record<string, unknown>)[field]).toBeDefined();
  },
);

Then(
  "the response {string} MUST be {string}",
  async function (this: CustomWorld, path: string, expected: string) {
    const value = resolvePath(parsedBody(this), path);
    expect(String(value)).toBe(expected);
  },
);

Then(
  "the response content type MUST include {string}",
  async function (this: CustomWorld, contentType: string) {
    expect(this.lastApiContentType).toContain(contentType);
  },
);

Then(
  "the response body MUST contain text {string}",
  async function (this: CustomWorld, text: string) {
    expect(this.lastApiBodyText).toContain(text);
  },
);

Then(
  "the response body MUST not be empty",
  async function (this: CustomWorld) {
    expect(this.lastApiBodyText.trim().length).toBeGreaterThan(0);
  },
);

Then(
  "the response data MUST be a non-empty array",
  async function (this: CustomWorld) {
    const data = parsedBody(this)["data"];
    expect(Array.isArray(data)).toBe(true);
    expect((data as unknown[]).length).toBeGreaterThan(0);
  },
);

/**
 * Captures a response value for later steps, e.g.
 *   And the client stores the response data "items[0].id" as "certId"
 *   When the client sends GET "/api/certificates/{certId}"
 */
Then(
  "the client stores the response data {string} as {string}",
  async function (this: CustomWorld, path: string, name: string) {
    const value = resolvePath(parsedBody(this)["data"], path);
    expect(value, `Expected ${path} to resolve`).toBeDefined();
    this.storedData[name] = String(value);
  },
);

Then(
  "the client stores the response {string} as {string}",
  async function (this: CustomWorld, path: string, name: string) {
    const value = resolvePath(parsedBody(this), path);
    expect(value, `Expected ${path} to resolve`).toBeDefined();
    this.storedData[name] = String(value);
  },
);

/**
 * SR-010 / SR-011: refresh rotation — the backend mints a new session
 * and revokes the presented token. These steps keep a handle on both
 * tokens so a scenario can prove the old one died.
 */
Given(
  "the client holds a session token as {string}",
  async function (this: CustomWorld, role: string) {
    this.previousSessionToken = undefined;
    this.sessionToken = generateTestToken(assertRole(role));
  },
);

When(
  "the client refreshes the session token",
  async function (this: CustomWorld) {
    if (!this.sessionToken) throw new Error("No session token held");
    this.previousSessionToken = this.sessionToken;
    const response = await this.apiContext.post("/api/auth/refresh", {
      headers: { Authorization: `Bearer ${this.sessionToken}` },
    });
    this.lastApiStatus = response.status();
    this.lastApiBodyText = await response.text();
    this.lastApiContentType = response.headers()["content-type"] ?? "";
    try {
      this.lastApiResponse = JSON.parse(this.lastApiBodyText);
    } catch {
      this.lastApiResponse = undefined;
    }
    expect(this.lastApiStatus).toBe(200);
    const newToken = resolvePath(this.lastApiResponse, "data.access_token");
    expect(newToken).toBeDefined();
    this.sessionToken = String(newToken);
  },
);

Then(
  "the previous session token MUST be rejected",
  async function (this: CustomWorld) {
    if (!this.previousSessionToken) throw new Error("No previous session token held");
    const response = await this.apiContext.post("/api/auth/refresh", {
      headers: { Authorization: `Bearer ${this.previousSessionToken}` },
    });
    expect(response.status()).toBe(401);
  },
);

When(
  "the client logs out the session",
  async function (this: CustomWorld) {
    if (!this.sessionToken) throw new Error("No session token held");
    const response = await this.apiContext.post("/api/auth/logout", {
      headers: { Authorization: `Bearer ${this.sessionToken}` },
    });
    this.lastApiStatus = response.status();
  },
);

Then(
  "the session token MUST be rejected",
  async function (this: CustomWorld) {
    if (!this.sessionToken) throw new Error("No session token held");
    const response = await this.apiContext.get("/api/agents", {
      headers: { Authorization: `Bearer ${this.sessionToken}` },
    });
    // A revoked session is rejected (401) rather than downgraded.
    expect(response.status()).toBe(401);
  },
);


