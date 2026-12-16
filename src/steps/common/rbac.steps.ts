import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { COCKPIT } from "../../config/constants.js";
import type { FrameLocator, Page } from "playwright";

function getRoot(world: CustomWorld): Page | FrameLocator {
  if (world.isCockpit) {
    return world.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
  }
  return world.page;
}

/**
 * SR-003: role-denied controls are NOT rendered (not merely disabled) —
 * the frontend gates alert lifecycle actions, policy management buttons,
 * bulk selection and SSH Connect behind canWrite()/isAdmin().
 */
Then(
  "the {string} button MUST NOT be rendered",
  async function (this: CustomWorld, name: string) {
    const button = getRoot(this).getByRole("button", { name, exact: true });
    await expect(button).toHaveCount(0);
  },
);

Then(
  "the {string} button MUST be visible",
  async function (this: CustomWorld, name: string) {
    const button = getRoot(this).getByRole("button", { name });
    await expect(button.first()).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  "the {string} link MUST NOT be rendered",
  async function (this: CustomWorld, name: string) {
    const link = getRoot(this).getByRole("link", { name });
    await expect(link).toHaveCount(0);
  },
);

Then(
  "the {string} element MUST NOT be rendered",
  async function (this: CustomWorld, text: string) {
    const element = getRoot(this).getByText(text).first();
    await expect(element).toHaveCount(0);
  },
);

Then(
  "the {string} element MUST be visible",
  async function (this: CustomWorld, text: string) {
    const element = getRoot(this).getByText(text).first();
    await expect(element).toBeVisible({ timeout: 10_000 });
  },
);

/**
 * SR-028 / FR-003: the sidebar (and its hamburger toggle, FR-076) is
 * available in every authenticated state.
 */
When(
  "the user toggles the sidebar",
  async function (this: CustomWorld) {
    const hamburger = getRoot(this).getByRole("button", { name: "Toggle sidebar" });
    await hamburger.click();
  },
);

Then(
  "the sidebar MUST be visible",
  async function (this: CustomWorld) {
    const sidebar = getRoot(this).locator("nav[aria-label='Main navigation'], aside, nav").first();
    await expect(sidebar).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  "the sidebar MUST be collapsed",
  async function (this: CustomWorld) {
    // Collapsing sets the layout modifier class; the nav element itself
    // stays mounted (FR-076).
    await expect(
      getRoot(this).locator(".layout--sidebar-collapsed"),
    ).toHaveCount(1, { timeout: 10_000 });
  },
);
