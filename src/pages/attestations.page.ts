import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class AttestationsPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /Attestation Analytics/i);
  }

  kpiCard(title: string): Locator {
    return this.locator(".kpi-card").filter({ hasText: title });
  }

  get failureCategorizationSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Failure Categorization/i),
    });
  }

  get hourlyVolumeSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Hourly Volume/i),
    });
  }

  get correlatedIncidentsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Correlated Incidents/i),
    });
  }

  get failuresTable(): Locator {
    return this.failureCategorizationSection.locator("table.data-table");
  }

  get emptyState(): Locator {
    return this.getByText("No failures recorded");
  }

  async goto(): Promise<void> {
    await this.navigateTo("/attestations");
  }
}
