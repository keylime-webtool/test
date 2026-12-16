import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

/**
 * The standalone SPA login page is OIDC/SAML-only (SR-001): there are no
 * username/password fields. The backend auth endpoints are exercised
 * through the API profile; here we validate the redirect UX.
 */
export class LoginPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /Keylime Monitoring Dashboard/i);
  }

  get signInButton(): Locator {
    return this.getByRole("button", { name: /Sign in with OIDC\/SAML/i });
  }

  get redirectingText(): Locator {
    return this.getByText(/Redirecting to the identity provider/i);
  }

  get errorMessage(): Locator {
    return this.getByRole("alert");
  }

  get backToDashboardLink(): Locator {
    return this.getByRole("link", { name: /Back to dashboard/i });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/login");
  }

  async clickSignIn(): Promise<void> {
    await this.signInButton.click();
  }
}
