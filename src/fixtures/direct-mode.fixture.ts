import type { Route } from "playwright";
import { CustomWorld } from "../support/world.js";
import { DIRECT_MODE_STORAGE } from "../config/constants.js";
import { loadEnvironment } from "../config/env.js";

/**
 * Minimal upstream-Keylime-shaped data (SDD 3.3.3 / docs/rest_apis/2_1):
 * `operational_state` numbers are the keylime states.py pull-mode codes.
 */
interface VerifierAgentRaw {
  operational_state: number;
  ip: string | null;
  port: number | null;
  v?: string | null;
  severity_level?: number | null;
  last_event_id?: string | null;
  attestation_count?: number | null;
  last_successful_attestation?: number | null;
  tpm_policy?: string | null;
  has_runtime_policy?: number | null;
  has_mb_refstate?: number | null;
}

interface RegistrarAgentData {
  aik_tpm: string | null;
  ek_tpm: string | null;
  ekcert: string | null;
  mtls_cert: string | null;
  ip: string | null;
  port: number | null;
  regcount?: number | null;
}

const NOW_EPOCH = Math.floor(Date.now() / 1000);

const DIRECT_FLEET: Record<string, VerifierAgentRaw> = {
  "d432fbb3-d2f1-4a97-9ef7-75bd81c00000": {
    operational_state: 3, // GET_QUOTE
    ip: "127.0.0.1",
    port: 9002,
    v: "default",
    attestation_count: 12,
    last_successful_attestation: NOW_EPOCH - 60,
    tpm_policy: '{"23":"0000..."}',
    has_runtime_policy: 1,
    has_mb_refstate: 0,
  },
  "a1b2c3d4-0000-1111-2222-333344445555": {
    operational_state: 7, // FAILED
    ip: "127.0.0.2",
    port: 9002,
    v: "default",
    severity_level: 2,
    last_event_id: "qoute_validation.quote_validation",
    attestation_count: 4,
    last_successful_attestation: NOW_EPOCH - 3600,
    has_runtime_policy: 1,
  },
  "f7e6d5c4-b3a2-9180-7654-321098765432": {
    operational_state: 5, // PROVIDE_V
    ip: "127.0.0.3",
    port: 9002,
    attestation_count: 9,
    last_successful_attestation: NOW_EPOCH - 30,
  },
  "b2c3d4e5-a1b0-8765-4321-fedcba987654": {
    operational_state: 9, // INVALID_QUOTE
    ip: "127.0.0.4",
    port: 9002,
    severity_level: 3,
    last_event_id: "attestation.failure",
    attestation_count: 2,
  },
  "c5d6e7f8-a9b0-4321-8765-abcdef012345": {
    operational_state: 0, // REGISTERED
    ip: "127.0.0.5",
    port: 9002,
  },
  "e6f7a8b9-c0d1-2345-6789-aabbccddeeff": {
    operational_state: 8, // TERMINATED
    ip: null,
    port: null,
  },
};

const REGISTRAR_AGENTS: Record<string, RegistrarAgentData> = {
  "d432fbb3-d2f1-4a97-9ef7-75bd81c00000": {
    aik_tpm: "ATpmAikValue",
    ek_tpm: "ATpmEkValue",
    ekcert: null,
    mtls_cert: "-----BEGIN CERTIFICATE-----\nMIIC...\n-----END CERTIFICATE-----",
    ip: "127.0.0.1",
    port: 9002,
    regcount: 1,
  },
  "a1b2c3d4-0000-1111-2222-333344445555": {
    aik_tpm: "ATpmAikValue2",
    ek_tpm: "ATpmEkValue2",
    ekcert: "-----BEGIN CERTIFICATE-----\nMIIB...\n-----END CERTIFICATE-----",
    mtls_cert: null,
    ip: "127.0.0.2",
    port: 9002,
    regcount: 2,
  },
};

function envelope(results: unknown): Record<string, unknown> {
  return { code: 200, status: "Success", results };
}

/**
 * Activates Direct Mode in the browser (FR-102/FR-103): the persisted
 * connection-mode keys are written before the SPA boots. By default the
 * Keylime Verifier/Registrar APIs are served through Playwright route
 * interception (upstream-shaped envelopes, no CORS-enabled service
 * needed). When DIRECT_VERIFIER_URL and DIRECT_REGISTRAR_URL are both
 * set, interception is skipped and the browser talks to real Keylime
 * services; scenarios that depend on the simulated fleet are then
 * skipped via the handle's `interceptionEnabled` flag.
 *
 * Returns a handle to mutate service behaviour mid-scenario (take a
 * service down for FR-108, or mutate the fleet for FR-105).
 */
export interface DirectModeHandle {
  fleet: Map<string, VerifierAgentRaw>;
  registrarAgents: Map<string, RegistrarAgentData>;
  /** False when real Keylime services are configured via env vars. */
  interceptionEnabled: boolean;
  setServiceDown(service: "verifier" | "registrar", down: boolean): void;
}

/** True when Direct Mode tests target real Keylime services. */
export function isRealDirectServices(): boolean {
  return loadEnvironment().realDirectServices;
}

export async function activateDirectMode(world: CustomWorld): Promise<DirectModeHandle> {
  const fleet = new Map(Object.entries(structuredClone(DIRECT_FLEET)));
  const registrarAgents = new Map(Object.entries(structuredClone(REGISTRAR_AGENTS)));
  const down: { verifier: boolean; registrar: boolean } = {
    verifier: false,
    registrar: false,
  };

  await world.page.addInitScript(
    ({ flag, verifierUrl, registrarUrl }) => {
      localStorage.setItem(flag, "true");
      localStorage.setItem("directVerifierUrl", verifierUrl);
      localStorage.setItem("directRegistrarUrl", registrarUrl);
    },
    {
      flag: DIRECT_MODE_STORAGE.FLAG,
      verifierUrl: world.directVerifierUrl,
      registrarUrl: world.directRegistrarUrl,
    },
  );

  const handle: DirectModeHandle = {
    fleet,
    registrarAgents,
    interceptionEnabled: !isRealDirectServices(),
    setServiceDown(service, isDown) {
      down[service] = isDown;
    },
  };

  // Real-service mode: the browser talks straight to Keylime; no
  // interception is installed so requests reach the configured services.
  if (!handle.interceptionEnabled) {
    return handle;
  }

  const serve = async (route: Route, body: unknown, status = 200): Promise<void> => {
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  };

  const fail = async (route: Route): Promise<void> => {
    await route.abort("connectionrefused");
  };

  await world.page.route(
    new RegExp(`${escapeRegex(world.directVerifierUrl)}/v2\\.0/agents`),
    async (route) => {
      if (down.verifier) return fail(route);
      const url = new URL(route.request().url());
      const segments = url.pathname.split("/").filter(Boolean); // ["v2.0", "agents", ...]
      const agentId = segments.length >= 3 ? decodeURIComponent(segments[2]!) : null;
      const method = route.request().method();

      if (method === "GET" && !agentId) {
        const dict: Record<string, VerifierAgentRaw> = {};
        for (const [id, raw] of fleet) dict[id] = raw;
        return serve(route, envelope(dict));
      }
      if (agentId && method === "GET") {
        const raw = fleet.get(agentId);
        if (!raw) return serve(route, { code: 404, status: "Not Found", results: {} }, 404);
        return serve(route, envelope(raw));
      }
      // POST (enroll), PUT reactivate/stop, DELETE — mutate the fleet.
      if (agentId && method === "POST") {
        fleet.set(agentId, {
          operational_state: 0,
          ip: "127.0.0.9",
          port: 9002,
          v: "default",
        });
        return serve(route, envelope({}));
      }
      if (agentId && method === "DELETE") {
        fleet.delete(agentId);
        return serve(route, envelope({}));
      }
      if (agentId && method === "PUT") {
        return serve(route, envelope({}));
      }
      return serve(route, { code: 405, status: "Method Not Allowed", results: {} }, 405);
    },
  );

  await world.page.route(
    new RegExp(`${escapeRegex(world.directRegistrarUrl)}/v2\\.0/agents`),
    async (route) => {
      if (down.registrar) return fail(route);
      const url = new URL(route.request().url());
      const segments = url.pathname.split("/").filter(Boolean);
      const agentId = segments.length >= 3 ? decodeURIComponent(segments[2]!) : null;
      const method = route.request().method();

      if (method === "GET" && !agentId) {
        return serve(route, envelope({ uuids: [...registrarAgents.keys()] }));
      }
      if (agentId && method === "GET") {
        const data = registrarAgents.get(agentId);
        if (!data) return serve(route, { code: 404, status: "Not Found", results: {} }, 404);
        return serve(route, envelope(data));
      }
      if (agentId && method === "DELETE") {
        registrarAgents.delete(agentId);
        return serve(route, envelope({}));
      }
      return serve(route, { code: 405, status: "Method Not Allowed", results: {} }, 405);
    },
  );

  // FR-108: /version probes polled by useDirectServiceProbe every second.
  const probeRoute = (service: "verifier" | "registrar") => async (route: Route) => {
    if (down[service]) return fail(route);
    return serve(route, envelope({ version: "2.0" }));
  };
  await world.page.route(
    new RegExp(`${escapeRegex(world.directVerifierUrl)}/version`),
    probeRoute("verifier"),
  );
  await world.page.route(
    new RegExp(`${escapeRegex(world.directRegistrarUrl)}/version`),
    probeRoute("registrar"),
  );

  return handle;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
