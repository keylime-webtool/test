import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { IntegrationsPage } from "../../pages/integrations.page.js";

When("the user views the Integrations page", async function (this: CustomWorld) {
  const integrations = new IntegrationsPage(this);
  await integrations.goto();
  await integrations.waitForPageLoad();
});

Then(
  "the {string} connection status MUST be visible",
  async function (this: CustomWorld, serviceName: string) {
    const integrations = new IntegrationsPage(this);
    const card = integrations.serviceCard(serviceName);
    await expect(card).toBeVisible({ timeout: 15_000 });
    await expect(card.locator(".status-badge").first()).toBeVisible();
  },
);

Then(
  "the {string} section MUST be visible",
  async function (this: CustomWorld, sectionTitle: string) {
    const integrations = new IntegrationsPage(this);
    await expect(integrations.section(sectionTitle)).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-086: topology view (default) with List View toggle. */
When(
  "the user switches to the {string} view",
  async function (this: CustomWorld, viewName: string) {
    const integrations = new IntegrationsPage(this);
    const button =
      viewName.toLowerCase() === "topology"
        ? integrations.topologyViewButton
        : integrations.listViewButton;
    await button.click();
  },
);

Then(
  "the Topology View MUST be selected",
  async function (this: CustomWorld) {
    const integrations = new IntegrationsPage(this);
    await expect(integrations.topologyViewButton).toHaveAttribute("aria-pressed", "true", {
      timeout: 10_000,
    });
  },
);

Then(
  "the List View MUST be selected",
  async function (this: CustomWorld) {
    const integrations = new IntegrationsPage(this);
    await expect(integrations.listViewButton).toHaveAttribute("aria-pressed", "true", {
      timeout: 10_000,
    });
  },
);
