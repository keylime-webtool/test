import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { AgentListPage } from "../../pages/agent-list.page.js";

When(
  "the user views the Agent Fleet Management list",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await agentList.goto();
    await agentList.waitForPageLoad();
  },
);

Then(
  "the agent list table MUST be visible",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await expect(agentList.agentTable).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the agent list table MUST have column {string}",
  async function (this: CustomWorld, column: string) {
    const agentList = new AgentListPage(this);
    await expect(agentList.tableHeader(column)).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the agent list MUST display at least {int} agents",
  async function (this: CustomWorld, minCount: number) {
    const agentList = new AgentListPage(this);
    await expect(agentList.tableRows.first()).toBeVisible({ timeout: 15_000 });
    const count = await agentList.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  },
);

Then(
  "the agent list MUST display exactly {int} agents",
  async function (this: CustomWorld, expectedCount: number) {
    const agentList = new AgentListPage(this);
    await expect(agentList.tableRows).toHaveCount(expectedCount, { timeout: 15_000 });
  },
);

Then(
  "the agent row for {string} MUST show state {string}",
  async function (this: CustomWorld, agentId: string, stateLabel: string) {
    const agentList = new AgentListPage(this);
    const row = agentList.agentRowById(agentId).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    await expect(row.locator(".status-badge").first()).toHaveText(new RegExp(stateLabel, "i"));
  },
);

When(
  "the user searches for agent {string}",
  async function (this: CustomWorld, query: string) {
    const agentList = new AgentListPage(this);
    await agentList.searchAgents(query);
  },
);

/** FR-014: multi-criteria filtering (state select, mode select, search). */
When(
  "the user filters the agent list by state {string}",
  async function (this: CustomWorld, state: string) {
    const agentList = new AgentListPage(this);
    await agentList.filterByState(state);
  },
);

When(
  "the user filters the agent list by mode {string}",
  async function (this: CustomWorld, mode: string) {
    const agentList = new AgentListPage(this);
    await agentList.filterByMode(mode);
  },
);

When(
  "the user resets the agent filters",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await agentList.showAllAgentsButton.click();
  },
);

/** FR-013: pagination controls render only when the fleet spans pages. */
Then(
  "the pagination controls MUST NOT be rendered",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await expect(agentList.previousPageButton).toHaveCount(0);
    await expect(agentList.nextPageButton).toHaveCount(0);
    await expect(agentList.paginationLabel).toHaveCount(0);
  },
);

When(
  "the user clicks the Next page button",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await agentList.nextPageButton.click();
  },
);

When(
  "the user clicks on agent {string}",
  async function (this: CustomWorld, agentId: string) {
    const agentList = new AgentListPage(this);
    const row = agentList.agentRowById(agentId).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    await row.click();
    this.currentAgentId = agentId;
  },
);

Then(
  "the agent state distribution section MUST be visible",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await expect(agentList.stateDistributionSection).toBeVisible({ timeout: 15_000 });
  },
);
