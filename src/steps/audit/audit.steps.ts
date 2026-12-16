import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { AuditLogPage } from "../../pages/audit-log.page.js";

When("the user views the Audit Log", async function (this: CustomWorld) {
  const auditLog = new AuditLogPage(this);
  await auditLog.goto();
  await auditLog.waitForPageLoad();
});

Then(
  "the audit log MUST display entries",
  async function (this: CustomWorld) {
    const auditLog = new AuditLogPage(this);
    await expect(auditLog.tableRows.first()).toBeVisible({ timeout: 15_000 });
    const count = await auditLog.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(1);
  },
);

Then(
  "the audit table MUST have column {string}",
  async function (this: CustomWorld, column: string) {
    const auditLog = new AuditLogPage(this);
    await expect(auditLog.tableHeader(column)).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-061: tamper-evident hash chain status. */
Then(
  "the hash chain MUST be verified",
  async function (this: CustomWorld) {
    const auditLog = new AuditLogPage(this);
    await expect(auditLog.chainVerifiedBadge).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the audit export buttons MUST be visible",
  async function (this: CustomWorld) {
    const auditLog = new AuditLogPage(this);
    await expect(auditLog.exportCsvButton).toBeVisible({ timeout: 15_000 });
    await expect(auditLog.exportJsonButton).toBeVisible();
  },
);
