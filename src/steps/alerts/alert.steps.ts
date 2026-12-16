import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { AlertsPage } from "../../pages/alerts.page.js";

When("the user views the Alerts page", async function (this: CustomWorld) {
  const alerts = new AlertsPage(this);
  await alerts.goto();
  await alerts.waitForPageLoad();
});

Then(
  "the alert list MUST be visible",
  async function (this: CustomWorld) {
    const alerts = new AlertsPage(this);
    await expect(alerts.alertTable).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the alert list MUST display at least {int} alerts",
  async function (this: CustomWorld, minCount: number) {
    const alerts = new AlertsPage(this);
    await expect(alerts.tableRows.first()).toBeVisible({ timeout: 15_000 });
    const count = await alerts.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  },
);

Then(
  "the alert KPI card {string} MUST be visible",
  async function (this: CustomWorld, title: string) {
    const alerts = new AlertsPage(this);
    await expect(
      alerts.severityKpi(title as "Critical" | "Warnings" | "Info"),
    ).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user filters alerts by severity {string}",
  async function (this: CustomWorld, severity: string) {
    const alerts = new AlertsPage(this);
    await alerts.filterBySeverity(severity);
  },
);

When(
  "the user filters alerts by state {string}",
  async function (this: CustomWorld, state: string) {
    const alerts = new AlertsPage(this);
    await alerts.filterByState(state);
  },
);

When(
  "the user filters alerts by type {string}",
  async function (this: CustomWorld, type: string) {
    const alerts = new AlertsPage(this);
    await alerts.filterByType(type);
  },
);

Then(
  "the alert in row {int} MUST have state {string}",
  async function (this: CustomWorld, rowIndex: number, state: string) {
    const alerts = new AlertsPage(this);
    const row = alerts.alertRow(rowIndex);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await expect(row.locator(".status-badge").first()).toHaveText(
      new RegExp(state.replace(/_/g, "[ _]"), "i"),
    );
  },
);

/** FR-047: lifecycle workflow — actions gated by the alert's state. */
async function runRowAction(
  world: CustomWorld,
  rowIndex: number,
  action: string,
): Promise<void> {
  const alerts = new AlertsPage(world);
  const row = alerts.alertRow(rowIndex);
  await expect(row).toBeVisible({ timeout: 15_000 });
  await alerts.actionButton(row, action).click();
  // Wait for the table to refresh after the mutation invalidates queries.
  await world.page.waitForTimeout(500);
}

When(
  "the user acknowledges the alert in row {int}",
  async function (this: CustomWorld, rowIndex: number) {
    await runRowAction(this, rowIndex, "Acknowledge");
  },
);

When(
  "the user investigates the alert in row {int}",
  async function (this: CustomWorld, rowIndex: number) {
    await runRowAction(this, rowIndex, "Investigate");
  },
);

When(
  "the user resolves the alert in row {int}",
  async function (this: CustomWorld, rowIndex: number) {
    await runRowAction(this, rowIndex, "Resolve");
  },
);

When(
  "the user dismisses the alert in row {int}",
  async function (this: CustomWorld, rowIndex: number) {
    await runRowAction(this, rowIndex, "Dismiss");
  },
);

When(
  "the user escalates the alert in row {int}",
  async function (this: CustomWorld, rowIndex: number) {
    await runRowAction(this, rowIndex, "Escalate");
  },
);

Then(
  "the alert in row {int} MUST show the escalated badge",
  async function (this: CustomWorld, rowIndex: number) {
    const alerts = new AlertsPage(this);
    const row = alerts.alertRow(rowIndex);
    await expect(alerts.escalatedBadge(row)).toBeVisible({ timeout: 15_000 });
  },
);

/** SR-003: the Actions column is not rendered for read-only viewers. */
Then(
  "the alert actions column MUST NOT be rendered",
  async function (this: CustomWorld) {
    const alerts = new AlertsPage(this);
    await expect(alerts.alertTable.locator("thead").filter({ hasText: /Actions/i })).toHaveCount(0);
  },
);

Then(
  "the alert actions column MUST be visible",
  async function (this: CustomWorld) {
    const alerts = new AlertsPage(this);
    await expect(
      alerts.alertTable.locator("thead").filter({ hasText: /Actions/i }),
    ).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-085: distribution pie charts by severity, type and state. */
Then(
  "the alert distribution chart {string} MUST be visible",
  async function (this: CustomWorld, title: string) {
    const alerts = new AlertsPage(this);
    await expect(alerts.pieSection(`By ${title}`)).toBeVisible({ timeout: 15_000 });
  },
);
