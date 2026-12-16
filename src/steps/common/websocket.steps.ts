import { Given, When, Then, After } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import {
  connectWebSocket,
  type WebSocketTestClient,
} from "../../fixtures/websocket.fixture.js";
import { loadEnvironment } from "../../config/env.js";
import { generateTestToken } from "../../fixtures/auth.fixture.js";

let wsClient: WebSocketTestClient | null = null;
let unauthenticatedRejected = false;

/**
 * Open WebSocket sockets keep the Node event loop alive, hanging the
 * cucumber-js process after the run completes. Close any socket left
 * open by a scenario (e.g. one that failed mid-way).
 */
After(async function () {
  if (wsClient) {
    try {
      wsClient.close();
    } catch {
      // already closed
    }
    wsClient = null;
  }
});

function wsUrl(): string {
  const env = loadEnvironment();
  return `ws://localhost:${env.backendPort}/ws/events`;
}

Given(
  "a WebSocket connection is established",
  async function (this: CustomWorld) {
    wsClient = await connectWebSocket(wsUrl(), {
      token: generateTestToken("operator"),
    });
  },
);

Given(
  "a WebSocket connection is established to the {string} channel",
  async function (this: CustomWorld, channel: string) {
    wsClient = await connectWebSocket(wsUrl(), {
      token: generateTestToken("operator"),
      channel,
    });
  },
);

Given(
  "an unauthenticated WebSocket connection is attempted",
  async function (this: CustomWorld) {
    wsClient = null;
    try {
      const client = await connectWebSocket(wsUrl());
      client.close();
      unauthenticatedRejected = false;
    } catch {
      // Expected: the backend rejects unauthenticated upgrades.
      unauthenticatedRejected = true;
    }
  },
);

When(
  "the WebSocket connection drops unexpectedly",
  async function (this: CustomWorld) {
    if (wsClient) {
      wsClient.close();
      wsClient = null;
    }
    this.attach("WebSocket connection closed to simulate drop", "text/plain");
  },
);

When(
  "the client subscribes to the {string} channel",
  async function (this: CustomWorld, channel: string) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    wsClient.send(JSON.stringify({ action: "subscribe", channel }));
  },
);

When(
  "the client subscribes to an unknown channel",
  async function (this: CustomWorld) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    wsClient.send(
      JSON.stringify({ action: "subscribe", channel: "definitely-not-a-channel" }),
    );
  },
);

When(
  "a revocation notification is ingested",
  async function (this: CustomWorld) {
    // FR-097 / SR-031: unauthenticated webhook receiver. Requires the
    // backend to run with NOTIFICATIONS_ALLOW_UNSIGNED=true (test env).
    // Envelope: {"msg": "<stringified json>", "signature": "..."}.
    const response = await this.apiContext.post(
      "/api/integrations/notifications/revocation",
      {
        data: JSON.stringify({
          msg: JSON.stringify({
            type: "revocation",
            agent_id: "a1b2c3d4-0000-1111-2222-333344445555",
            event_id: "qoute_validation.quote_validation",
            severity_label: "critical",
            event_time: new Date().toISOString(),
          }),
          signature: "",
        }),
      },
    );
    this.lastApiStatus = response.status();
    expect(response.status()).toBe(202);
  },
);

Then(
  "the WebSocket MUST receive a message within {int} seconds",
  async function (this: CustomWorld, seconds: number) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    const message = await wsClient.waitForMessage(seconds * 1000);
    expect(message).toBeTruthy();
    this.lastApiResponse = JSON.parse(message);
  },
);

/** FR-100: notification.created frames on the notifications channel. */
Then(
  "the WebSocket MUST receive a {string} event within {int} seconds",
  async function (this: CustomWorld, eventType: string, seconds: number) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    const message = await wsClient.waitForEvent(eventType, seconds * 1000);
    this.lastApiResponse = JSON.parse(message);
    expect((this.lastApiResponse as { type: string }).type).toBe(eventType);
  },
);

Then(
  "the WebSocket MUST receive an error reply within {int} seconds",
  async function (this: CustomWorld, seconds: number) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    const message = await wsClient.waitForMessage(seconds * 1000);
    const parsed = JSON.parse(message) as { type?: string; error?: string };
    expect(parsed.type === "error" || parsed.error !== undefined).toBe(true);
  },
);

Then(
  "the WebSocket connection MUST be open",
  async function (this: CustomWorld) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    expect(wsClient.ws.readyState).toBe(1); // WebSocket.OPEN
  },
);

Then(
  "the WebSocket connection MUST be closed",
  async function (this: CustomWorld) {
    if (!wsClient) throw new Error("No WebSocket connection established");
    expect(wsClient.ws.readyState).toBeGreaterThanOrEqual(2); // CLOSING/CLOSED
    wsClient = null;
  },
);

Then(
  "the unauthenticated WebSocket connection MUST be rejected",
  async function (this: CustomWorld) {
    expect(unauthenticatedRejected).toBe(true);
  },
);
