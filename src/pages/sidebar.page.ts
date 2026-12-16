import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";
import { SIDEBAR_MODULES } from "../config/constants.js";

type SidebarModuleName = (typeof SIDEBAR_MODULES)[number];

export class SidebarPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get sidebar(): Locator {
    return this.locator("nav[aria-label='Main navigation'], aside, nav").first();
  }

  get toggleButton(): Locator {
    return this.getByRole("button", { name: "Toggle sidebar" });
  }

  navLink(name: SidebarModuleName | string): Locator {
    return this.sidebar.locator("a").filter({ hasText: name }).first();
  }

  get activeLink(): Locator {
    return this.sidebar.locator("a.sidebar__link--active, a[aria-current='page']");
  }

  get logoLink(): Locator {
    return this.getByRole("link", { name: "Keylime Dashboard" });
  }

  /**
   * FR-081: Integrations nav entry carries a red indicator when an
   * integration service is unreachable.
   */
  get integrationsOutageIndicator(): Locator {
    return this.sidebar.locator("a").filter({ hasText: "Integrations" }).locator("!");
  }

  async goto(): Promise<void> {
    await this.navigateTo("/");
  }
}
