import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { PoliciesPage } from "../../pages/policies.page.js";

When("the user views the Policies page", async function (this: CustomWorld) {
  const policies = new PoliciesPage(this);
  await policies.goto();
  await policies.waitForPageLoad();
});

Then(
  "the policy list MUST display at least {int} policies",
  async function (this: CustomWorld, minCount: number) {
    const policies = new PoliciesPage(this);
    await expect(policies.tableRows.first()).toBeVisible({ timeout: 15_000 });
    const count = await policies.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  },
);

Then(
  "the policy list MUST display exactly {int} policies",
  async function (this: CustomWorld, expectedCount: number) {
    const policies = new PoliciesPage(this);
    await expect(policies.tableRows).toHaveCount(expectedCount, { timeout: 15_000 });
  },
);

Then(
  "the policy table MUST have column {string}",
  async function (this: CustomWorld, column: string) {
    const policies = new PoliciesPage(this);
    await expect(policies.tableHeader(column)).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the policy {string} MUST be listed with kind {string}",
  async function (this: CustomWorld, name: string, kind: string) {
    const policies = new PoliciesPage(this);
    const row = policies.policyRow(name);
    await expect(row).toBeVisible({ timeout: 15_000 });
    await expect(row.getByText(kind, { exact: true })).toBeVisible();
  },
);

When(
  "the user searches for policy {string}",
  async function (this: CustomWorld, query: string) {
    const policies = new PoliciesPage(this);
    await policies.searchPolicies(query);
  },
);

Then(
  "the policy {string} MUST NOT be listed",
  async function (this: CustomWorld, name: string) {
    const policies = new PoliciesPage(this);
    await expect(policies.policyRow(name)).toHaveCount(0, { timeout: 10_000 });
  },
);
