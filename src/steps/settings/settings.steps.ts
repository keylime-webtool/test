import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { SettingsPage } from "../../pages/settings.page.js";

When("the user views the Settings page", async function (this: CustomWorld) {
  const settings = new SettingsPage(this);
  await settings.goto();
  await settings.waitForPageLoad();
});

Then(
  "the Verifier URL input MUST be visible",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.verifierUrlInput).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the Registrar URL input MUST be visible",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.registrarUrlInput).toBeVisible({ timeout: 15_000 });
  },
);

Then(
  "the Backend URL input MUST be visible",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.backendUrlInput).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-074 / FR-102: Mock | Production | Direct environment control. */
Then(
  "the environment segmented control MUST offer {string}",
  async function (this: CustomWorld, mode: string) {
    const settings = new SettingsPage(this);
    await expect(
      settings.environmentModeButton(mode as "Mock" | "Production" | "Direct"),
    ).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user selects the {string} environment mode",
  async function (this: CustomWorld, mode: string) {
    const settings = new SettingsPage(this);
    await settings.environmentModeButton(mode as "Mock" | "Production" | "Direct").click();
  },
);

Then(
  "the Apply Changes button MUST be disabled",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.applyChangesButton).toBeDisabled({ timeout: 10_000 });
  },
);

Then(
  "the Apply Changes button MUST be enabled",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.applyChangesButton).toBeEnabled({ timeout: 10_000 });
  },
);

When(
  "the user opens the {string} settings section",
  async function (this: CustomWorld, section: string) {
    const settings = new SettingsPage(this);
    await settings.openSection(section);
  },
);

Then(
  "the {string} settings section MUST be visible",
  async function (this: CustomWorld, section: string) {
    const settings = new SettingsPage(this);
    await expect(
      settings.sectionLink(
        section as
          | "Keylime Connection"
          | "Keylime Certificates"
          | "Visualization"
          | "Compliance Reports"
          | "Alert Thresholds"
          | "External Integrations"
          | "General Settings",
      ),
    ).toBeVisible({ timeout: 15_000 });
  },
);

/** FR-073: mTLS certificate configuration inputs. */
Then(
  "the certificate configuration inputs MUST be visible",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.certificateDirectoryInput).toBeVisible({ timeout: 15_000 });
    // CA/client cert/key paths belong to the "Manually" mode (FR-073).
    await settings.manualCertificateModeButton.click();
    await expect(settings.caCertificatePathInput).toBeVisible({ timeout: 10_000 });
    await expect(settings.clientCertificatePathInput).toBeVisible();
    await expect(settings.clientKeyPathInput).toBeVisible();
  },
);

/** FR-078/FR-079/FR-080: visualization preferences. */
Then(
  "the visualization preferences MUST be visible",
  async function (this: CustomWorld) {
    const settings = new SettingsPage(this);
    await expect(settings.themeSelect).toBeVisible({ timeout: 15_000 });
    await expect(settings.autoRefreshToggle).toBeVisible();
    await expect(settings.timezoneSelect).toBeVisible();
    await expect(settings.dateFormatSelect).toBeVisible();
    await expect(settings.timeFormatSelect).toBeVisible();
  },
);
