import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { navigateToCockpitPlugin } from "../../fixtures/cockpit-auth.fixture.js";
import { COCKPIT } from "../../config/constants.js";

/**
 * FR-088: the plugin is served by Cockpit at /keylime and renders into
 * #app. Cockpit loads it inside an iframe named after the component.
 */
Given("the Cockpit plugin is loaded", async function (this: CustomWorld) {
  await navigateToCockpitPlugin(this.page);
  const iframe = this.page.locator(COCKPIT.IFRAME_SELECTOR);
  await expect(iframe).toBeVisible({ timeout: 15_000 });
});

Then(
  "the Cockpit plugin MUST be displayed in the iframe",
  async function (this: CustomWorld) {
    const iframe = this.page.locator(COCKPIT.IFRAME_SELECTOR);
    await expect(iframe).toBeVisible({ timeout: 10_000 });
    const app = this.page.frameLocator(COCKPIT.IFRAME_SELECTOR).locator("#app");
    await expect(app).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the plugin MUST display the sidebar navigation",
  async function (this: CustomWorld) {
    const iframe = this.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
    const nav = iframe.getByRole("navigation").or(iframe.locator("nav").first());
    await expect(nav.first()).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  "the Cockpit sidebar MUST show {string}",
  async function (this: CustomWorld, label: string) {
    const iframe = this.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
    const entry = iframe.getByRole("link", { name: label }).or(iframe.getByText(label));
    await expect(entry.first()).toBeVisible({ timeout: 15_000 });
  },
);

/**
 * SR-030: Cockpit PAM session — the login form belongs to Cockpit
 * itself, not the plugin.
 */
Given("the Cockpit login page is displayed", async function (this: CustomWorld) {
  await this.page.goto("/");
  await this.page.waitForSelector("#login-user-input", { timeout: 15_000 });
});

Then(
  "the Cockpit PAM login form MUST be visible",
  async function (this: CustomWorld) {
    await expect(this.page.locator("#login-user-input")).toBeVisible();
    await expect(this.page.locator("#login-password-input")).toBeVisible();
    await expect(this.page.locator("#login-button")).toBeVisible();
  },
);

/**
 * FR-089: all backend communication flows through cockpit.http() /
 * websocket-stream1 (NFR-028) — observable as a functioning dashboard
 * behind the bridge.
 */
When(
  "the user navigates the Cockpit plugin to {string}",
  async function (this: CustomWorld, pageName: string) {
    const { PAGE_ROUTES } = await import("../../config/constants.js");
    const route = PAGE_ROUTES[pageName];
    if (!route) throw new Error(`Unknown page: ${pageName}`);
    const cockpitPath = route === "/" ? "" : route.replace(/^\//, "");
    await this.page.goto(`${this.baseUrl}${COCKPIT.PLUGIN_PATH}#/${cockpitPath}`);
    await this.page.waitForLoadState("domcontentloaded");
  },
);
