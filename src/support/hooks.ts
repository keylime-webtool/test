import {
  BeforeAll,
  AfterAll,
  Before,
  After,
  setWorldConstructor,
  setDefaultTimeout,
  Status,
} from "@cucumber/cucumber";
import { chromium, request } from "playwright";
import { CustomWorld } from "./world.js";
import { loadEnvironment } from "../config/env.js";
import { scrubSensitiveData } from "./sensitive-data-scrubber.js";
import { activateDirectMode } from "../fixtures/direct-mode.fixture.js";

setWorldConstructor(CustomWorld);
setDefaultTimeout(30_000);

const env = loadEnvironment();

BeforeAll({ timeout: 30_000 }, async function () {
  CustomWorld.browser = await chromium.launch({
    channel: env.browserChannel,
    headless: env.headless,
    slowMo: env.slowMo,
  });
});

Before(async function (this: CustomWorld) {
  if (this.needsBrowser) {
    this.context = await CustomWorld.browser.newContext({
      baseURL: this.baseUrl,
      ignoreHTTPSErrors: true,
      recordVideo: env.recordVideo
        ? { dir: "reports/videos/" }
        : undefined,
    });
    // FR-083: the Raw Data copy button uses navigator.clipboard, which
    // headless Chromium only allows with granted permissions.
    await this.context.grantPermissions(["clipboard-read", "clipboard-write"]);
    this.page = await this.context.newPage();

    // FR-102: Direct Mode boots from persisted localStorage keys before
    // the SPA loads; Keylime APIs are served via route interception
    // (unless real services are configured via DIRECT_*_URL env vars).
    if (this.isDirect) {
      this.directModeHandle = await activateDirectMode(this);
    }
  }

  this.apiContext = await request.newContext({
    baseURL: this.apiBaseUrl,
    ignoreHTTPSErrors: true,
  });
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    const safeName = scenario.pickle.name.replace(/[^a-zA-Z0-9]/g, "-");
    const screenshotBuffer = await this.page.screenshot({ fullPage: true });
    this.attach(screenshotBuffer, "image/png");
    this.attach(
      scrubSensitiveData(`Failure screenshot captured for: ${safeName}`),
      "text/plain",
    );
  }

  if (this.apiContext) await this.apiContext.dispose();
  if (this.context) await this.context.close();
});

AfterAll(async function () {
  if (CustomWorld.browser) await CustomWorld.browser.close();
});
