import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class AuditLogPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /Audit Log/i);
  }

  get auditTable(): Locator {
    return this.locator("table.data-table");
  }

  get tableRows(): Locator {
    return this.auditTable.locator("tbody tr");
  }

  auditRow(index: number): Locator {
    return this.tableRows.nth(index);
  }

  tableHeader(name: string): Locator {
    return this.auditTable.locator("thead th, thead .data-table__th").filter({
      hasText: name,
    });
  }

  /** FR-061: tamper-evident hash-chain status badge. */
  get chainVerifiedBadge(): Locator {
    return this.getByText(/Chain Verified/i);
  }

  get chainBrokenBadge(): Locator {
    return this.getByText(/Chain Broken/i);
  }

  get severityFilter(): Locator {
    return this.getByLabel("Filter by severity");
  }

  get exportCsvButton(): Locator {
    return this.getByRole("button", { name: "Export CSV" });
  }

  get exportJsonButton(): Locator {
    return this.getByRole("button", { name: "Export JSON" });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/audit");
  }
}
