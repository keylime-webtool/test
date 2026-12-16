import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class AgentListPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /^Agents$/);
  }

  get agentTable(): Locator {
    return this.locator("table.data-table");
  }

  tableHeader(name: string): Locator {
    return this.agentTable.locator("thead th, thead .data-table__th").filter({
      hasText: name,
    });
  }

  get tableRows(): Locator {
    return this.agentTable.locator("tbody tr");
  }

  get searchInput(): Locator {
    // Scoped to main content: the topbar search shares the same
    // aria-label ("Search agents").
    return this.getByRole("main").getByLabel("Search agents");
  }

  get stateFilter(): Locator {
    return this.getByLabel("Filter by state");
  }

  get modeFilter(): Locator {
    return this.getByLabel("Filter by mode");
  }

  get showAllAgentsButton(): Locator {
    return this.getByRole("button", { name: "Show All Agents" });
  }

  get previousPageButton(): Locator {
    return this.getByRole("button", { name: "Previous" });
  }

  get nextPageButton(): Locator {
    return this.getByRole("button", { name: "Next" });
  }

  get paginationLabel(): Locator {
    return this.getByText(/Page \d+ of \d+/);
  }

  get agentCount(): Locator {
    return this.getByText(/Showing \d+ agents|\d+ agents/i).first();
  }

  agentRow(index: number): Locator {
    return this.tableRows.nth(index);
  }

  agentRowById(agentId: string): Locator {
    return this.tableRows.filter({ hasText: agentId });
  }

  agentLink(agentId: string): Locator {
    return this.tableRows.filter({ hasText: agentId }).first();
  }

  get stateDistributionSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Agent State Distribution/i),
    });
  }

  get addAgentButton(): Locator {
    return this.getByRole("button", { name: "Add Agent" });
  }

  get addAgentForm(): Locator {
    return this.locator('form[aria-label="Add agent to Verifier"]');
  }

  get bulkSelectCheckbox(): Locator {
    return this.agentTable.locator('input[type="checkbox"]').first();
  }

  async goto(): Promise<void> {
    await this.navigateTo("/agents");
  }

  async searchAgents(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async filterByState(state: string): Promise<void> {
    await this.stateFilter.selectOption(state);
  }

  async filterByMode(mode: string): Promise<void> {
    await this.modeFilter.selectOption(mode);
  }
}
