import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class TopbarPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get searchInput(): Locator {
    return this.locator(".topbar").getByLabel("Search agents");
  }

  /** FR-009: bell is visible to anonymous users too. */
  get notificationBell(): Locator {
    return this.locator('[aria-label*="notifications" i], [aria-label="Notifications"]');
  }

  unreadBadge(count: number): Locator {
    return this.getByLabel(`${count} unread notifications`);
  }

  get notificationList(): Locator {
    return this.getByRole("dialog").or(this.locator(".notification-list"));
  }

  get timeRangeSelector(): Locator {
    return this.getByRole("group", { name: "Time range selector" });
  }

  timeRangeButton(range: string): Locator {
    return this.timeRangeSelector.getByRole("button", { name: range, exact: true });
  }

  get themeToggleButton(): Locator {
    return this.getByLabel(/Switch to (dark|light) theme/);
  }

  get settingsButton(): Locator {
    return this.getByLabel("Settings");
  }

  get userMenuButton(): Locator {
    return this.getByLabel("User account");
  }

  get signOutButton(): Locator {
    return this.getByLabel("Sign out");
  }

  get signInLink(): Locator {
    return this.getByLabel("Sign in");
  }

  get hamburgerButton(): Locator {
    return this.getByLabel("Toggle sidebar");
  }

  async goto(): Promise<void> {
    await this.navigateTo("/");
  }

  async searchAgents(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchInput.press("Enter");
  }
}
