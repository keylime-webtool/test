import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../../support/world.js";
import { LoginPage } from "../../pages/login.page.js";

Given("the user is on the login page", async function (this: CustomWorld) {
  const login = new LoginPage(this);
  await login.goto();
  await login.waitForPageLoad();
});

/** SR-001: OIDC/SAML sign-in entry point. */
Then(
  "the OIDC sign-in button MUST be visible",
  async function (this: CustomWorld) {
    const login = new LoginPage(this);
    await expect(login.signInButton).toBeVisible({ timeout: 15_000 });
  },
);

When(
  "the user clicks the OIDC sign-in button",
  async function (this: CustomWorld) {
    const login = new LoginPage(this);
    await login.clickSignIn();
  },
);

/**
 * Without OIDC_ISSUER_URL configured, the backend auth endpoints answer
 * 503 and the SPA surfaces the unavailability message.
 */
Then(
  "the authentication unavailability message MUST be displayed",
  async function (this: CustomWorld) {
    const login = new LoginPage(this);
    await expect(login.errorMessage).toContainText(/Authentication service unavailable/i, {
      timeout: 15_000,
    });
  },
);

/** SR-001: anonymous viewers may return to the dashboard without signing in. */
Then(
  "the back-to-dashboard link MUST be visible",
  async function (this: CustomWorld) {
    const login = new LoginPage(this);
    await expect(login.backToDashboardLink).toBeVisible({ timeout: 15_000 });
  },
);
