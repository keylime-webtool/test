import { WebSocket, type RawData } from "ws";

export interface WebSocketTestClient {
  readonly ws: WebSocket;
  readonly messages: string[];
  send(data: string): void;
  waitForMessage(timeoutMs?: number): Promise<string>;
  waitForEvent(eventType: string, timeoutMs?: number): Promise<string>;
  close(): void;
}

export interface WebSocketOptions {
  token?: string;
  /** Pre-subscribes via ?channel= (FR-090 / NFR-021). */
  channel?: string;
}

/**
 * Connects to the backend WebSocket (/ws/events). JWT travels as a query
 * parameter because browsers cannot set headers on an upgrade request;
 * the channel may be pre-subscribed via query param (same mechanism the
 * Cockpit plugin uses) and is additionally announced with a subscribe
 * frame, matching the backend's dual handshake support.
 */
export async function connectWebSocket(
  url: string,
  options: WebSocketOptions = {},
): Promise<WebSocketTestClient> {
  const params = new URLSearchParams();
  if (options.token) params.set("token", options.token);
  if (options.channel) params.set("channel", options.channel);
  // URLSearchParams entries are not own enumerable properties, so the
  // query string must be built via toString() — never Object.keys().
  const queryString = params.toString();
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  const messages: string[] = [];

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(fullUrl, {
      rejectUnauthorized: false,
    });

    const client: WebSocketTestClient = {
      ws,
      messages,
      send(data: string) {
        ws.send(data);
      },
      waitForMessage(timeoutMs = 5_000): Promise<string> {
        return new Promise((msgResolve, msgReject) => {
          if (messages.length > 0) {
            msgResolve(messages.shift()!);
            return;
          }

          const timeout = setTimeout(() => {
            msgReject(new Error("Timed out waiting for WebSocket message"));
          }, timeoutMs);

          ws.once("message", (data: RawData) => {
            clearTimeout(timeout);
            msgResolve(data.toString());
          });
        });
      },
      waitForEvent(eventType: string, timeoutMs = 10_000): Promise<string> {
        return new Promise((msgResolve, msgReject) => {
          const poll = (): void => {
            const index = messages.findIndex((m) => {
              try {
                return (JSON.parse(m) as { type?: string }).type === eventType;
              } catch {
                return false;
              }
            });
            if (index >= 0) {
              msgResolve(messages.splice(index, 1)[0]!);
              return;
            }
            setTimeout(poll, 200);
          };
          poll();
          setTimeout(
            () => msgReject(new Error(`Timed out waiting for ${eventType} event`)),
            timeoutMs,
          );
        });
      },
      close() {
        ws.close();
      },
    };

    ws.on("open", () => {
      if (options.channel) {
        ws.send(JSON.stringify({ action: "subscribe", channel: options.channel }));
      }
      resolve(client);
    });
    ws.on("error", (err: Error) => reject(err));
    ws.on("message", (data: RawData) => messages.push(data.toString()));
  });
}
