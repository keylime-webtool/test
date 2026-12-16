import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class PoliciesPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /^Policies$/);
  }

  get policyTable(): Locator {
    return this.locator("table.data-table");
  }

  get tableRows(): Locator {
    return this.policyTable.locator("tbody tr");
  }

  policyRow(name: string): Locator {
    return this.tableRows.filter({ hasText: name }).first();
  }

  get searchInput(): Locator {
    return this.getByLabel("Search policies");
  }

  /** Only rendered for canWrite() roles (SR-003). */
  get newPolicyButton(): Locator {
    return this.getByRole("button", { name: "New Policy" });
  }

  get importButton(): Locator {
    return this.getByRole("button", { name: "Import" });
  }

  tableHeader(name: string): Locator {
    return this.policyTable.locator("thead th, thead .data-table__th").filter({
      hasText: name,
    });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/policies");
  }

  async searchPolicies(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }
}
