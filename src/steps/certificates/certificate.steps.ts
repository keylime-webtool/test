import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { CertificatesPage } from "../../pages/certificates.page.js";
import { CertificateDetailPage } from "../../pages/certificate-detail.page.js";

When("the user views the Certificates page", async function (this: CustomWorld) {
  const certificates = new CertificatesPage(this);
  await certificates.goto();
  await certificates.waitForPageLoad();
});

Then(
  "the certificate list MUST be visible",
  async function (this: CustomWorld) {
    const certificates = new CertificatesPage(this);
    await expect(certificates.certificateTable).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the certificate list MUST display at least {int} certificates",
  async function (this: CustomWorld, minCount: number) {
    const certificates = new CertificatesPage(this);
    await expect(certificates.tableRows.first()).toBeVisible({ timeout: 15_000 });
    const count = await certificates.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  },
);

Then(
  "the certificate KPI {string} MUST be visible",
  async function (this: CustomWorld, title: string) {
    const certificates = new CertificatesPage(this);
    await expect(certificates.kpiCard(title)).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the certificate type filter MUST be visible",
  async function (this: CustomWorld) {
    const certificates = new CertificatesPage(this);
    await expect(certificates.typeFilterGroup).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user filters certificates by type {string}",
  async function (this: CustomWorld, type: string) {
    const certificates = new CertificatesPage(this);
    await certificates.filterByType(type);
  },
);

Then(
  "the expiry timeline section MUST be visible",
  async function (this: CustomWorld) {
    const certificates = new CertificatesPage(this);
    await expect(certificates.expiryTimelineSection).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user opens the first certificate detail",
  async function (this: CustomWorld) {
    const certificates = new CertificatesPage(this);
    const firstRow = certificates.tableRows.first();
    await expect(firstRow).toBeVisible({ timeout: 15_000 });
    await firstRow.click();
  },
);

Then(
  "the certificate detail MUST be displayed",
  async function (this: CustomWorld) {
    const detail = new CertificateDetailPage(this);
    await expect(detail.backButton).toBeVisible({ timeout: 15_000 });
    await expect(detail.detailsSection).toBeVisible();
  },
);

Then(
  "the certificate download buttons MUST be visible",
  async function (this: CustomWorld) {
    const detail = new CertificateDetailPage(this);
    await expect(detail.downloadPemButton).toBeVisible({ timeout: 15_000 });
    await expect(detail.downloadDerButton).toBeVisible();
  },
);
