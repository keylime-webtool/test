import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { AttestationsPage } from "../../pages/attestations.page.js";

When("the user views the Attestations page", async function (this: CustomWorld) {
  const attestations = new AttestationsPage(this);
  await attestations.goto();
  await attestations.waitForPageLoad();
});

Then(
  "the attestation KPI {string} MUST be visible",
  async function (this: CustomWorld, title: string) {
    const attestations = new AttestationsPage(this);
    await expect(attestations.kpiCard(title)).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the failure categorization section MUST be visible",
  async function (this: CustomWorld) {
    const attestations = new AttestationsPage(this);
    await expect(attestations.failureCategorizationSection).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the failure categorization table MUST be visible",
  async function (this: CustomWorld) {
    const attestations = new AttestationsPage(this);
    await expect(attestations.failuresTable).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the hourly volume section MUST be visible",
  async function (this: CustomWorld) {
    const attestations = new AttestationsPage(this);
    await expect(attestations.hourlyVolumeSection).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the correlated incidents section MUST be visible",
  async function (this: CustomWorld) {
    const attestations = new AttestationsPage(this);
    await expect(attestations.correlatedIncidentsSection).toBeVisible({ timeout: 15_000 });
  },
);
