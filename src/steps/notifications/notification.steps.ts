import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { COCKPIT } from "../../config/constants.js";
import { TopbarPage } from "../../pages/topbar.page.js";
import { SidebarPage } from "../../pages/sidebar.page.js";
import type { FrameLocator, Page } from "playwright";

function getRoot(world: CustomWorld): Page | FrameLocator {
  if (world.isCockpit) {
    return world.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
  }
  return world.page;
}

/** FR-009: the bell is available to anonymous and authenticated users. */
Then(
  "the notification bell MUST be visible",
  async function (this: CustomWorld) {
    const topbar = new TopbarPage(this);
    await expect(topbar.notificationBell.first()).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user opens the notification list",
  async function (this: CustomWorld) {
    const topbar = new TopbarPage(this);
    await topbar.notificationBell.first().click();
  },
);

Then(
  "the notification list MUST be visible",
  async function (this: CustomWorld) {
    const list = getRoot(this).locator(".notification-list, [role='dialog']").first();
    await expect(list).toBeVisible({ timeout: 10_000 });
  },
);

/** FR-100: toast delivery for critical notifications (via WS channel). */
Then(
  "a critical notification toast MUST be displayed",
  async function (this: CustomWorld) {
    const toast = getRoot(this).locator(".toast, [role='status'], [role='alert']").filter({
      hasText: /revocation|critical/i,
    });
    await expect(toast.first()).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-003: sidebar exposes every core module. */
Then(
  "the sidebar MUST contain a link to {string}",
  async function (this: CustomWorld, moduleName: string) {
    const sidebar = new SidebarPage(this);
    await expect(sidebar.navLink(moduleName)).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user navigates via the sidebar to {string}",
  async function (this: CustomWorld, moduleName: string) {
    const sidebar = new SidebarPage(this);
    await sidebar.navLink(moduleName).click();
  },
);

Then(
  "the {string} sidebar link MUST be active",
  async function (this: CustomWorld, moduleName: string) {
    const sidebar = new SidebarPage(this);
    await expect(sidebar.activeLink.filter({ hasText: moduleName })).toBeVisible({
      timeout: 10_000,
    });
  },
);

/** FR-005: global time range selector. */
Then(
  "the time range selector MUST be visible",
  async function (this: CustomWorld) {
    const topbar = new TopbarPage(this);
    await expect(topbar.timeRangeSelector).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the time range selector MUST offer {string}",
  async function (this: CustomWorld, range: string) {
    const topbar = new TopbarPage(this);
    await expect(topbar.timeRangeButton(range)).toBeVisible({ timeout: 10_000 });
  },
);

/** FR-008: dark/light theme toggle. */
Then(
  "the theme toggle MUST be visible",
  async function (this: CustomWorld) {
    const topbar = new TopbarPage(this);
    await expect(topbar.themeToggleButton).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user toggles the theme",
  async function (this: CustomWorld) {
    const topbar = new TopbarPage(this);
    await topbar.themeToggleButton.click();
  },
);

/** FR-004: global agent search in the topbar. */
When(
  "the user searches from the topbar for {string}",
  async function (this: CustomWorld, query: string) {
    const topbar = new TopbarPage(this);
    await topbar.searchAgents(query);
  },
);
