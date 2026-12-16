import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { SKIPPED } from "../../support/skip.js";
import { isRealDirectServices } from "../../fixtures/direct-mode.fixture.js";
import { AgentListPage } from "../../pages/agent-list.page.js";
import { AgentDetailPage } from "../../pages/agent-detail.page.js";

/** FR-102: Direct Mode was activated by the Before hook via localStorage. */
Given("Direct Mode is active", async function (this: CustomWorld) {
  if (!this.directModeHandle) {
    throw new Error("Direct Mode was not activated — is the CUCUMBER_PROFILE=direct?");
  }
  this.attach("Direct Mode active: browser talks straight to Verifier/Registrar", "text/plain");
});

Given("the Verifier service is unreachable", async function (this: CustomWorld) {
  if (isRealDirectServices()) return SKIPPED;
  this.directModeHandle?.setServiceDown("verifier", true);
});

Given("the Registrar service is unreachable", async function (this: CustomWorld) {
  if (isRealDirectServices()) return SKIPPED;
  this.directModeHandle?.setServiceDown("registrar", true);
});

/** FR-106: persistent mode indicator. */
Then("the Direct Mode indicator MUST be visible", async function (this: CustomWorld) {
  // Rendered in more than one chrome location — any instance suffices.
  await expect(this.page.locator(".direct-mode-indicator").first()).toBeVisible({
    timeout: 10_000,
  });
});

/** FR-103: backend-dependent views are gated with an explicit placeholder. */
Then("the view MUST be gated in Direct Mode", async function (this: CustomWorld) {
  await expect(this.page.getByText("Unavailable in Direct Mode")).toBeVisible({
    timeout: 10_000,
  });
});

Then("the login view MUST redirect away in Direct Mode", async function (this: CustomWorld) {
  await this.page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 10_000 });
});

/** FR-108: connectivity error banner with stale-data marking. */
Then("the Direct Mode connectivity banner MUST be visible", async function (this: CustomWorld) {
  const banner = this.page.locator(".direct-banner");
  await expect(banner).toBeVisible({ timeout: 15_000 });
  await expect(banner).toHaveAttribute("role", "alert");
  await expect(this.page.getByLabel("Direct Mode connectivity error")).toBeVisible();
});

Then("the banner MUST mention the unreachable {string}", async function (
  this: CustomWorld,
  service: string,
) {
  const banner = this.page.locator(".direct-banner");
  await expect(banner.getByText(new RegExp(`Cannot reach.*${service}`, "i"))).toBeVisible({
    timeout: 15_000,
  });
});

Then("the banner MUST mark the data as stale", async function (this: CustomWorld) {
  await expect(
    this.page.getByText(/Data shown below may be stale/i),
  ).toBeVisible({ timeout: 15_000 });
});

/** FR-104: fleet and agent reads come straight from the Verifier. */
Then("the Direct Mode fleet MUST contain at least {int} agents", async function (
  this: CustomWorld,
  minCount: number,
) {
  const agentList = new AgentListPage(this);
  await expect(agentList.agentTable).toBeVisible({ timeout: 15_000 });
  const count = await agentList.tableRows.count();
  expect(count).toBeGreaterThanOrEqual(minCount);
});

Then("the agent {string} MUST be listed in Direct Mode", async function (
  this: CustomWorld,
  agentId: string,
) {
  const agentList = new AgentListPage(this);
  await expect(agentList.agentRowById(agentId).first()).toBeVisible({ timeout: 15_000 });
});

Then("the agent {string} MUST NOT be listed", async function (
  this: CustomWorld,
  agentId: string,
) {
  const agentList = new AgentListPage(this);
  await expect(agentList.agentRowById(agentId)).toHaveCount(0, { timeout: 15_000 });
});

/** FR-105: agent management operations against the Verifier/Registrar. */
When(
  "the user opens the Add Agent form in Direct Mode",
  async function (this: CustomWorld) {
    const agentList = new AgentListPage(this);
    await agentList.addAgentButton.click();
    await expect(agentList.addAgentForm).toBeVisible({ timeout: 10_000 });
  },
);

When(
  "the user adds agent {string} in Direct Mode",
  async function (this: CustomWorld, agentId: string) {
    const form = this.page.locator('form[aria-label="Add agent to Verifier"]');
    await form.locator("#add-agent-id").fill(agentId);
    await form.locator("#add-agent-ip").fill("127.0.0.9");
    await form.locator("#add-agent-port").fill("9002");
    await form.locator("#add-agent-ak").fill("test-ak");
    await form.locator("#add-agent-mtls").fill("test-mtls-cert");
    await form.getByRole("button", { name: "Add Agent to Verifier" }).click();
  },
);

When(
  "the user reactivates agent {string} on the Verifier in Direct Mode",
  async function (this: CustomWorld, agentId: string) {
    const detail = new AgentDetailPage(this);
    await detail.gotoAgent(agentId);
    await detail.directActionButton("Reactivate on Verifier").click();
  },
);

When(
  "the user deletes agent {string} from the Verifier in Direct Mode",
  async function (this: CustomWorld, agentId: string) {
    const detail = new AgentDetailPage(this);
    await detail.gotoAgent(agentId);
    await detail.directActionButton("Delete on Verifier").click();
    await expect(detail.confirmDialog).toBeVisible({ timeout: 10_000 });
    await detail.confirmDeleteButton.click();
  },
);

Then(
  "the Direct Mode action MUST report success",
  async function (this: CustomWorld) {
    await expect(this.page.getByText(/Reactivate issued|deleted|removed/i).first()).toBeVisible({
      timeout: 10_000,
    });
  },
);

/** FR-104: agent detail shows Verifier quote data plus Registrar identity. */
Then(
  "the agent detail MUST show the Registrar Identity tab in Direct Mode",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await expect(detail.tab("Registrar Identity")).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  "the agent detail MUST show the last failure event context",
  async function (this: CustomWorld) {
    const detail = new AgentDetailPage(this);
    await expect(detail.lastFailureEventSection).toBeVisible({ timeout: 10_000 });
  },
);
