import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class AlertsPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /Alert Center/i);
  }

  get alertTable(): Locator {
    return this.locator("table.data-table");
  }

  get tableRows(): Locator {
    return this.alertTable.locator("tbody tr");
  }

  alertRow(index: number): Locator {
    return this.tableRows.nth(index);
  }

  alertRowByText(text: string): Locator {
    return this.tableRows.filter({ hasText: text }).first();
  }

  get actionsHeader(): Locator {
    return this.alertTable.locator("thead").filter({ hasText: /Actions/i });
  }

  severityKpi(title: "Critical" | "Warnings" | "Info"): Locator {
    // KpiCard renders the interactive variant as a plain div without an
    // aria-label — match on the card title text instead.
    return this.locator(".kpi-card").filter({ hasText: title }).first();
  }

  get severityFilter(): Locator {
    return this.getByLabel("Filter by severity");
  }

  get stateFilter(): Locator {
    return this.getByLabel("Filter by state");
  }

  get typeFilter(): Locator {
    return this.getByLabel("Filter by type");
  }

  get showAllAlertsButton(): Locator {
    return this.getByRole("button", { name: "Show All Alerts" });
  }

  actionButton(row: Locator, action: string): Locator {
    return row.getByRole("button", { name: action, exact: true });
  }

  rowStateBadge(row: Locator): Locator {
    return row.locator(".status-badge").first();
  }

  escalatedBadge(row: Locator): Locator {
    return row.getByText(/Escalated ×\d+/);
  }

  get errorAlert(): Locator {
    return this.getByRole("alert");
  }

  /** FR-085 distribution pie charts. */
  pieSection(title: string): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, title),
    });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/alerts");
  }

  async filterBySeverity(severity: string): Promise<void> {
    await this.severityFilter.selectOption(severity);
  }

  async filterByState(state: string): Promise<void> {
    await this.stateFilter.selectOption(state);
  }

  async filterByType(type: string): Promise<void> {
    await this.typeFilter.selectOption(type);
  }
}
