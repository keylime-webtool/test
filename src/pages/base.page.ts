import type { Page, FrameLocator, Locator } from "playwright";
import { CustomWorld } from "../support/world.js";
import { COCKPIT } from "../config/constants.js";

/**
 * Base page object. Selectors are built from the real frontend surface:
 * aria-labels, ARIA roles, headings and stable CSS classes (the frontend
 * deliberately ships no data-testid attributes). All lookups are
 * automatically scoped to the Cockpit plugin iframe in cockpit mode
 * (NFR-027 iframe isolation).
 */
export abstract class BasePage {
  protected readonly world: CustomWorld;

  constructor(world: CustomWorld) {
    this.world = world;
  }

  protected get root(): Page | FrameLocator {
    if (this.world.isCockpit) {
      return this.world.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
    }
    return this.world.page;
  }

  protected locator(selector: string): Locator {
    return this.root.locator(selector);
  }

  protected getByRole(
    role: Parameters<Page["getByRole"]>[0],
    options?: Parameters<Page["getByRole"]>[1],
  ): Locator {
    return this.root.getByRole(role, options);
  }

  protected getByText(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.root.getByText(text, options);
  }

  protected getByLabel(
    label: string | RegExp,
    options?: { exact?: boolean },
  ): Locator {
    return this.root.getByLabel(label, options);
  }

  protected getByTestId(testId: string): Locator {
    return this.root.getByTestId(testId);
  }

  protected heading(level: 1 | 2 | 3, name: string | RegExp): Locator {
    return this.getByRole("heading", { level, name });
  }

  async navigateTo(path: string): Promise<void> {
    if (this.world.isCockpit) {
      // Cockpit plugins use cockpit.location hash routing (FR-088).
      const cockpitPath = path === "/" ? "" : path.replace(/^\//, "");
      await this.world.page.goto(
        `${this.world.baseUrl}${COCKPIT.PLUGIN_PATH}#/${cockpitPath}`,
      );
    } else {
      await this.world.page.goto(path);
    }
  }

  /**
   * The SPA continuously polls (1s health probes, react-query refresh), so
   * `networkidle` may never settle. Wait for DOM readiness only; every
   * assertion afterwards uses Playwright auto-waiting locators.
   */
  async waitForPageLoad(): Promise<void> {
    if (this.world.isCockpit) {
      const iframe = this.world.page.frameLocator(COCKPIT.IFRAME_SELECTOR);
      await iframe.locator("#app").waitFor({ state: "visible", timeout: 15_000 });
    }
    await this.world.page.waitForLoadState("domcontentloaded", { timeout: 15_000 });
  }

  async currentUrl(): Promise<string> {
    return this.world.page.url();
  }
}
