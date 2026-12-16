export type DeploymentMode = "standalone" | "cockpit" | "api-only" | "direct";

export interface WorldParameters {
  deploymentMode: DeploymentMode;
  baseUrl: string;
  apiBaseUrl: string;
  /** Direct Mode: Keylime Verifier base URL the browser talks to (FR-102). */
  directVerifierUrl?: string;
  /** Direct Mode: Keylime Registrar base URL the browser talks to (FR-102). */
  directRegistrarUrl?: string;
}
