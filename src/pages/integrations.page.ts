import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class IntegrationsPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /^Integrations$/);
  }

  /** FR-086: List View / Topology View toggle. */
  get viewModeToggle(): Locator {
    return this.getByLabel("View mode");
  }

  get listViewButton(): Locator {
    return this.viewModeToggle.getByRole("button", { name: "List View" });
  }

  get topologyViewButton(): Locator {
    return this.viewModeToggle.getByRole("button", { name: "Topology View" });
  }

  get webtoolBackendSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Webtool Backend/i),
    });
  }

  get coreServicesSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Core Services/i),
    });
  }

  get attestationBackendsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Attestation Backends/i),
    });
  }

  get notificationChannelsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Notification Channels/i),
    });
  }

  serviceCard(serviceName: string): Locator {
    return this.coreServicesSection.locator("div, article").filter({
      hasText: serviceName,
    }).first();
  }

  section(title: string): Locator {
    return this.locator(".section").filter({ hasText: title });
  }

  /** FR-086: rendered only in Production environment mode for canWrite roles. */
  sshButton(serviceName: string): Locator {
    return this.getByLabel(`SSH to ${serviceName}`);
  }

  async goto(): Promise<void> {
    await this.navigateTo("/integrations");
  }

  async switchToTopologyView(): Promise<void> {
    await this.topologyViewButton.click();
  }

  async switchToListView(): Promise<void> {
    await this.listViewButton.click();
  }
}
