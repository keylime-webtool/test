import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { PAGE_ROUTES, COCKPIT } from "../../config/constants.js";

async function navigateToPage(world: CustomWorld, pageName: string): Promise<void> {
  const route = PAGE_ROUTES[pageName];
  if (!route) throw new Error(`Unknown page: ${pageName}`);

  if (world.isCockpit) {
    const cockpitPath = route === "/" ? "" : route.replace(/^\//, "");
    await world.page.goto(`${world.baseUrl}${COCKPIT.PLUGIN_PATH}#/${cockpitPath}`);
  } else {
    await world.page.goto(route);
  }
  // The SPA continuously polls, so wait for the DOM only; element-level
  // assertions use Playwright auto-waiting afterwards.
  await world.page.waitForLoadState("domcontentloaded");
}

When(
  "the user navigates to the {string}",
  async function (this: CustomWorld, pageName: string) {
    await navigateToPage(this, pageName);
  },
);

Given(
  "the user is on the {string}",
  async function (this: CustomWorld, pageName: string) {
    await navigateToPage(this, pageName);
  },
);

/**
 * Raw navigation (URL params included), e.g. "/agents?state=FAILED".
 * Cockpit hash routing encodes query params after the hash.
 */
When(
  "the user navigates directly to {string}",
  async function (this: CustomWorld, path: string) {
    if (this.isCockpit) {
      const cockpitPath = path === "/" ? "" : path.replace(/^\//, "");
      await this.page.goto(`${this.baseUrl}${COCKPIT.PLUGIN_PATH}#/${cockpitPath}`);
    } else {
      await this.page.goto(path);
    }
    await this.page.waitForLoadState("domcontentloaded");
  },
);

Then(
  "the browser MUST navigate to {string}",
  async function (this: CustomWorld, expectedPath: string) {
    await this.page.waitForURL(`**${expectedPath}*`, { timeout: 10_000 });
    const url = this.page.url();
    expect(url).toContain(expectedPath);
  },
);

Then(
  "the browser URL MUST contain {string}",
  async function (this: CustomWorld, expectedFragment: string) {
    await this.page.waitForURL(`**${expectedFragment}*`, { timeout: 10_000 });
    expect(this.page.url()).toContain(expectedFragment);
  },
);
