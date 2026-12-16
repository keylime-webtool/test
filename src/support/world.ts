import { World, IWorldOptions } from "@cucumber/cucumber";
import {
  Browser,
  BrowserContext,
  Page,
  APIRequestContext,
} from "playwright";
import type { DeploymentMode, WorldParameters } from "../types/world.js";

export class CustomWorld extends World<WorldParameters> {
  static browser: Browser;

  context!: BrowserContext;
  page!: Page;
  apiContext!: APIRequestContext;

  lastApiResponse: unknown;
  lastApiStatus: number = 0;
  /** Raw body text (non-JSON payloads: /metrics, CSV export). */
  lastApiBodyText: string = "";
  lastApiContentType: string = "";
  /** Values captured from responses for use in later steps ({name} templates). */
  storedData: Record<string, string> = {};
  /** Session tokens for refresh-rotation scenarios (SR-010/SR-011). */
  sessionToken: string | undefined;
  previousSessionToken: string | undefined;
  currentAgentId: string | undefined;
  authToken: string | undefined;
  /** Role used for the current API request ("" = anonymous). */
  currentRole: string = "";
  /** Set by the Before hook in Direct Mode (FR-102 fixture). */
  directModeHandle: import("../fixtures/direct-mode.fixture.js").DirectModeHandle | undefined;

  constructor(options: IWorldOptions<WorldParameters>) {
    super(options);
  }

  get deploymentMode(): DeploymentMode {
    return this.parameters.deploymentMode;
  }

  get baseUrl(): string {
    return this.parameters.baseUrl;
  }

  get apiBaseUrl(): string {
    return this.parameters.apiBaseUrl;
  }

  get directVerifierUrl(): string {
    return this.parameters.directVerifierUrl ?? "http://localhost:3000";
  }

  get directRegistrarUrl(): string {
    return this.parameters.directRegistrarUrl ?? "http://localhost:3001";
  }

  get isCockpit(): boolean {
    return this.deploymentMode === "cockpit";
  }

  get isApiOnly(): boolean {
    return this.deploymentMode === "api-only";
  }

  get isStandalone(): boolean {
    return this.deploymentMode === "standalone";
  }

  /** Direct Mode: backend-less browser talking straight to Keylime (FR-102). */
  get isDirect(): boolean {
    return this.deploymentMode === "direct";
  }

  /** Direct Mode needs the same browser wiring as standalone. */
  get needsBrowser(): boolean {
    return !this.isApiOnly;
  }
}
