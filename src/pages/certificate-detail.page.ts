import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class CertificateDetailPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get backButton(): Locator {
    return this.getByLabel("Back to certificates list");
  }

  get pageTitle(): Locator {
    return this.heading(1, /Certificate/i);
  }

  get detailsSection(): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, /Certificate Details/i),
    });
  }

  get certificateField(): Locator {
    return this.locator(".cert-detail__field");
  }

  get certificateLabel(): Locator {
    return this.locator(".cert-detail__label");
  }

  get certificateValue(): Locator {
    return this.locator(".cert-detail__value");
  }

  get downloadPemButton(): Locator {
    // The PEM button carries aria-label="Download certificate in PEM
    // format", which overrides its text as the accessible name.
    return this.getByLabel("Download certificate in PEM format");
  }

  get downloadDerButton(): Locator {
    // Both export buttons carry aria-labels that override their text.
    return this.getByLabel("Download certificate in DER format");
  }

  async gotoCertificate(id: string): Promise<void> {
    await this.navigateTo(`/certificates/${id}`);
  }

  async goto(): Promise<void> {
    await this.navigateTo("/certificates");
  }
}
