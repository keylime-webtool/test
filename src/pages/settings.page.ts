import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

type SettingsSection =
  | "Keylime Connection"
  | "Keylime Certificates"
  | "Visualization"
  | "Compliance Reports"
  | "Alert Thresholds"
  | "External Integrations"
  | "General Settings";

export class SettingsPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /^Settings$/);
  }

  get sectionsNav(): Locator {
    return this.getByLabel("Settings sections");
  }

  sectionLink(section: SettingsSection | string): Locator {
    // Settings nav items are <button> elements, not links.
    return this.sectionsNav.getByRole("button", { name: section });
  }

  /** FR-074 / FR-102: Mock | Production | Direct segmented control. */
  environmentModeButton(mode: "Mock" | "Production" | "Direct"): Locator {
    return this.getByRole("button", { name: mode, exact: true });
  }

  get backendUrlInput(): Locator {
    return this.getByLabel("Backend URL");
  }

  get verifierUrlInput(): Locator {
    return this.getByLabel("Verifier URL");
  }

  get registrarUrlInput(): Locator {
    return this.getByLabel("Registrar URL");
  }

  get applyChangesButton(): Locator {
    return this.getByRole("button", { name: /Apply Changes|Applying\.\.\./ });
  }

  get certificateDirectoryInput(): Locator {
    return this.getByLabel("Certificate directory");
  }

  get caCertificatePathInput(): Locator {
    return this.getByLabel("CA certificate path");
  }

  get clientCertificatePathInput(): Locator {
    return this.getByLabel("Client certificate path");
  }

  get clientKeyPathInput(): Locator {
    return this.getByLabel("Client key path");
  }

  get applyButton(): Locator {
    return this.getByRole("button", { name: "Apply", exact: true });
  }

  get themeSelect(): Locator {
    return this.locator('select[aria-label="Theme"]');
  }

  get autoRefreshToggle(): Locator {
    return this.getByLabel("Auto-refresh toggle");
  }

  get timezoneSelect(): Locator {
    return this.locator('select[aria-label="Timezone"]');
  }

  get dateFormatSelect(): Locator {
    return this.locator('select[aria-label="Date format"]');
  }

  get timeFormatSelect(): Locator {
    return this.locator('select[aria-label="Time format"]');
  }

  /** FR-073: the certificate section offers directory and manual modes. */
  get manualCertificateModeButton(): Locator {
    return this.getByRole("button", { name: "Manually", exact: true });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/settings");
  }

  async openSection(section: SettingsSection | string): Promise<void> {
    await this.sectionLink(section).click();
  }
}
