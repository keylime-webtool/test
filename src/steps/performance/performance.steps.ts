import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { PerformancePage } from "../../pages/performance.page.js";

When("the user views the Performance page", async function (this: CustomWorld) {
  const performance = new PerformancePage(this);
  await performance.goto();
  await performance.waitForPageLoad();
});

Then(
  "the performance KPI {string} MUST be visible",
  async function (this: CustomWorld, title: string) {
    const performance = new PerformancePage(this);
    await expect(performance.kpiCard(title)).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the registrar metrics section MUST be visible",
  async function (this: CustomWorld) {
    const performance = new PerformancePage(this);
    await expect(performance.registrarMetricsSection).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the circuit breaker section MUST be visible",
  async function (this: CustomWorld) {
    const performance = new PerformancePage(this);
    await expect(performance.circuitBreakerSection).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the database pool section MUST be visible",
  async function (this: CustomWorld) {
    const performance = new PerformancePage(this);
    await expect(performance.databasePoolSection).toBeVisible({ timeout: 15_000 });
  },
);
