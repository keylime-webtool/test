export const PORTS = {
  MOCKOON_VERIFIER: 3000,
  MOCKOON_REGISTRAR: 3001,
  BACKEND: 8080,
  FRONTEND: 5173,
  COCKPIT: 9090,
} as const;

export const URLS = {
  MOCKOON_VERIFIER: "http://localhost:3000",
  MOCKOON_REGISTRAR: "http://localhost:3001",
  BACKEND: "http://localhost:8080",
  FRONTEND: "http://localhost:5173",
} as const;

/** Mock fleet served by the Mockoon verifier/registrar environments. */
export const MOCK_AGENTS = {
  PULL_HEALTHY: "d432fbb3-d2f1-4a97-9ef7-75bd81c00000",
  PULL_FAILED: "a1b2c3d4-0000-1111-2222-333344445555",
  PUSH_HEALTHY: "f7e6d5c4-b3a2-9180-7654-321098765432",
  PUSH_FAILED: "b2c3d4e5-a1b0-8765-4321-fedcba987654",
  PUSH_HEALTHY_2: "c5d6e7f8-a9b0-4321-8765-abcdef012345",
  PUSH_NULL_IP: "e6f7a8b9-c0d1-2345-6789-aabbccddeeff",
  PUSH_TIMEOUT: "d1e2f3a4-b5c6-7890-1234-567890abcdef",
  NOT_FOUND: "00000000-0000-0000-0000-000000000000",
} as const;

export const MOCK_POLICIES = {
  IMA_PRODUCTION: "production-v1",
  IMA_STAGING: "staging-v2",
  MEASURED_BOOT: "measured-boot-v1",
} as const;

/**
 * Canonical agent state vocabulary (keylime/common/states.py, SDD 3.3.3).
 * Pull-mode states 0-10, push-mode states 100-103.
 */
export const AGENT_STATES = {
  REGISTERED: "REGISTERED",
  START: "START",
  SAVED: "SAVED",
  GET_QUOTE: "GET_QUOTE",
  GET_QUOTE_RETRY: "GET_QUOTE_RETRY",
  PROVIDE_V: "PROVIDE_V",
  PROVIDE_V_RETRY: "PROVIDE_V_RETRY",
  FAILED: "FAILED",
  TERMINATED: "TERMINATED",
  INVALID_QUOTE: "INVALID_QUOTE",
  TENANT_FAILED: "TENANT_FAILED",
  PASS: "PASS",
  FAIL: "FAIL",
  PENDING: "PENDING",
  TIMEOUT: "TIMEOUT",
} as const;

/** Human-readable labels rendered by the frontend (keylimeStates.ts). */
export const AGENT_STATE_LABELS: Record<string, string> = {
  REGISTERED: "Registered",
  START: "Start",
  SAVED: "Saved",
  GET_QUOTE: "Get Quote",
  GET_QUOTE_RETRY: "Get Quote (retry)",
  PROVIDE_V: "Provide V",
  PROVIDE_V_RETRY: "Provide V (retry)",
  FAILED: "Failed",
  TERMINATED: "Terminated",
  INVALID_QUOTE: "Invalid Quote",
  TENANT_FAILED: "Tenant Quote Failed",
  PASS: "Pass",
  FAIL: "Fail",
  PENDING: "Pending",
  TIMEOUT: "Timeout",
  UNKNOWN: "Unknown",
};

export const ALERT_SEVERITIES = ["critical", "warning", "info"] as const;
export const ALERT_STATES = [
  "new",
  "acknowledged",
  "under_investigation",
  "resolved",
  "dismissed",
] as const;

export const ROLES = {
  VIEWER: "viewer",
  OPERATOR: "operator",
  ADMIN: "admin",
} as const;

/**
 * Cockpit plugin (FR-088): served by Cockpit at /keylime with hash-based
 * routing (cockpit.location). The plugin is a standalone PatternFly app,
 * not an iframe embedding the SPA.
 */
export const COCKPIT = {
  PLUGIN_PATH: "/keylime",
  IFRAME_SELECTOR: 'iframe[name*="keylime"]',
  PAM_GROUPS: {
    ADMIN: "keylime-admin",
    OPERATOR: "keylime-operator",
  },
} as const;

/** localStorage keys consumed by the frontend (connectionModeStore.ts). */
export const DIRECT_MODE_STORAGE = {
  FLAG: "directMode",
  VERIFIER_URL: "directVerifierUrl",
  REGISTRAR_URL: "directRegistrarUrl",
} as const;

export const PAGE_ROUTES: Record<string, string> = {
  Dashboard: "/",
  Agents: "/agents",
  Attestations: "/attestations",
  Policies: "/policies",
  Certificates: "/certificates",
  Alerts: "/alerts",
  Performance: "/performance",
  "Audit Log": "/audit",
  Integrations: "/integrations",
  Settings: "/settings",
  Login: "/login",
};

/** Sidebar modules every deployment mode MUST expose (FR-003). */
export const SIDEBAR_MODULES = [
  "Dashboard",
  "Agents",
  "Attestations",
  "Policies",
  "Certificates",
  "Alerts",
  "Performance",
  "Audit Log",
  "Integrations",
  "Settings",
] as const;
