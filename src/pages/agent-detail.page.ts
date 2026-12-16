import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

type AgentTab =
  | "TPM Policy"
  | "IMA Log"
  | "Boot Log"
  | "Certificates"
  | "Timeline"
  | "Raw Data"
  | "Registrar Identity";

export class AgentDetailPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get backButton(): Locator {
    return this.getByLabel("Back to agents list");
  }

  get agentStatus(): Locator {
    return this.locator(".status-badge").first();
  }

  get agentHeading(): Locator {
    return this.heading(1, /[0-9a-f]{8}-/i);
  }

  get lastFailureEventSection(): Locator {
    // Agent detail section headings are h3 (not h2 like list pages).
    return this.locator(".section").filter({
      has: this.heading(3, /Last Failure Event/i),
    });
  }

  get recentNotificationsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(3, /Recent Notifications/i),
    });
  }

  tab(name: AgentTab | string): Locator {
    return this.getByRole("tab", { name });
  }

  get activeTab(): Locator {
    return this.locator('[role="tab"][aria-selected="true"]');
  }

  get selectedTabPanel(): Locator {
    return this.locator('[role="tabpanel"]');
  }

  async selectTab(name: AgentTab | string): Promise<void> {
    await this.tab(name).click();
  }

  /** Raw Data source selector: All / Backend / Registrar / Verifier (FR-083). */
  rawDataSourceButton(source: string): Locator {
    return this.getByRole("button", { name: source, exact: true });
  }

  get copyRawDataButton(): Locator {
    return this.getByLabel("Copy raw data to clipboard");
  }

  get copiedConfirmation(): Locator {
    // The confirmation is conveyed by the button's aria-label flipping
    // to "Copied to clipboard" — there is no separate text element.
    return this.getByLabel("Copied to clipboard");
  }

  /** Direct Mode actions (FR-105). */
  get directActionsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Direct Mode Actions/i),
    });
  }

  directActionButton(action: string): Locator {
    return this.getByRole("button", { name: action });
  }

  get confirmDialog(): Locator {
    return this.getByRole("dialog");
  }

  get confirmDeleteButton(): Locator {
    return this.confirmDialog.getByRole("button", { name: "Delete" });
  }

  get cancelDeleteButton(): Locator {
    return this.confirmDialog.getByRole("button", { name: "Cancel" });
  }

  async gotoAgent(agentId: string): Promise<void> {
    await this.navigateTo(`/agents/${agentId}`);
  }

  async goto(): Promise<void> {
    await this.navigateTo("/agents");
  }
}
