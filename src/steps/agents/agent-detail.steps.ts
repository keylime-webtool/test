import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { AgentDetailPage } from "../../pages/agent-detail.page.js";

When(
  "the user views agent detail for {string}",
  async function (this: CustomWorld, agentId: string) {
    const detail = new AgentDetailPage(this);
    await detail.gotoAgent(agentId);
    await detail.waitForPageLoad();
    this.currentAgentId = agentId;
  },
);

Then(
  "the agent status MUST be {string}",
  async function (this: CustomWorld, expectedStatus: string) {
    const detail = new AgentDetailPage(this);
    await expect(detail.agentStatus).toHaveText(new RegExp(expectedStatus, "i"), {
      timeout: 15_000,
    });
  },
);

/** FR-020: six-tab deep-dive (backend mode) or Direct Mode tab set. */
Then(
  "the agent detail MUST offer the {string} tab",
  async function (this: CustomWorld, tabName: string) {
    const detail = new AgentDetailPage(this);
    await expect(detail.tab(tabName)).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user selects the {string} tab",
  async function (this: CustomWorld, tabName: string) {
    const detail = new AgentDetailPage(this);
    await detail.selectTab(tabName);
  },
);

Then(
  "the {string} tab content MUST be visible",
  async function (this: CustomWorld, tabName: string) {
    const detail = new AgentDetailPage(this);
    await expect(detail.tab(tabName)).toHaveAttribute("aria-selected", "true", {
      timeout: 15_000,
    });
  },
);

/** FR-083: copy-to-clipboard in the Raw Data source selector toolbar. */
Then(
  "the raw data copy button MUST be available",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await detail.selectTab("Raw Data");
    await expect(detail.copyRawDataButton).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user copies the raw data",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await detail.copyRawDataButton.click();
  },
);

Then(
  "the copy confirmation MUST be displayed",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await expect(detail.copiedConfirmation).toBeVisible({ timeout: 10_000 });
  },
);

/** FR-099: last failure event context (severity_level, last_event_id). */
Then(
  "the agent detail MUST show the failure event section",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await expect(detail.lastFailureEventSection).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the agent detail MUST show the recent notifications section",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await expect(detail.recentNotificationsSection).toBeVisible({ timeout: 15_000 });
  },
);
