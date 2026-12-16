import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class CertificatesPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /^Certificates$/);
  }

  get certificateTable(): Locator {
    return this.locator("table.data-table");
  }

  get tableRows(): Locator {
    return this.certificateTable.locator("tbody tr");
  }

  certificateRow(index: number): Locator {
    return this.tableRows.nth(index);
  }

  kpiCard(title: string): Locator {
    return this.locator(".kpi-card").filter({ hasText: title });
  }

  /** FR-050: All / EK / AK / mTLS type filter. */
  get typeFilterGroup(): Locator {
    return this.getByRole("group", { name: "Certificate type filter" });
  }

  typeFilterButton(type: string): Locator {
    return this.typeFilterGroup.getByRole("button", { name: type, exact: true });
  }

  get expiryTimelineSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /90-Day Expiry Timeline/i),
    });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/certificates");
  }

  async filterByType(type: string): Promise<void> {
    await this.typeFilterButton(type).click();
  }
}
