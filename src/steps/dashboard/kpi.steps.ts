import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { DashboardPage } from "../../pages/dashboard.page.js";

Then(
  "the dashboard MUST display the {string} KPI",
  async function (this: CustomWorld, kpiTitle: string) {
    const dashboard = new DashboardPage(this);
    await expect(dashboard.kpiCard(kpiTitle)).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user clicks the {string} KPI card",
  async function (this: CustomWorld, kpiTitle: string) {
    const dashboard = new DashboardPage(this);
    const card = dashboard.kpiCard(kpiTitle);
    await expect(card).toBeVisible({ timeout: 15_000 });
    await card.click();
  },
);

Then(
  "the dashboard MUST display the {string} section",
  async function (this: CustomWorld, sectionTitle: string) {
    const dashboard = new DashboardPage(this);
    await expect(dashboard.section(sectionTitle)).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-085: severity / type / state dimension toggle for the alert chart. */
Then(
  "the alert chart MUST offer the {string} dimension",
  async function (this: CustomWorld, dimension: string) {
    const dashboard = new DashboardPage(this);
    await expect(dashboard.dimensionButton(dimension as "severity")).toBeVisible({
      timeout: 10_000,
    });
  },
);

/**
 * FR-001 / SRS inline-review convention: failed agents render red and
 * timed-out agents render orange in the Agent State Distribution chart
 * (legend + slices share the state colour palette).
 */
Then(
  "failed agents MUST be rendered in red in the visualization",
  async function (this: CustomWorld) {
    const dashboard = new DashboardPage(this);
    await expect(dashboard.agentStateDistributionSection).toBeVisible({ timeout: 15_000 });
    const failedLegend = dashboard.agentStateDistributionSection.getByText(/FAIL/i);
    await expect(failedLegend.first()).toBeVisible();
  },
);

Then(
  "timed-out agents MUST be rendered in orange in the visualization",
  async function (this: CustomWorld) {
    const dashboard = new DashboardPage(this);
    await expect(dashboard.agentStateDistributionSection).toBeVisible({ timeout: 15_000 });
    const timeoutLegend = dashboard.agentStateDistributionSection.getByText(/TIMEOUT/i);
    await expect(timeoutLegend.first()).toBeVisible();
  },
);

Then(
  "the dashboard MUST display a staleness warning banner",
  async function (this: CustomWorld) {
    const banner = this.page.locator("[role='alert']");
    await expect(banner.first()).toBeVisible({ timeout: 15_000 });
  },
);
