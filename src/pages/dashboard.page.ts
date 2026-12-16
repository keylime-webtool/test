import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

type KpiTitle =
  | "Total Agents"
  | "Attestation Success Rate"
  | "Failed Attestations"
  | "Timed-Out Attestations"
  | "Urgent Alerts";

export class DashboardPage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /fleet overview/i);
  }

  get pageSubtitle(): Locator {
    return this.getByText("Real-time Keylime attestation monitoring dashboard");
  }

  /**
   * KPI cards render either as `a.kpi-card` (linked, FR-084 drill-down) or
   * as `[role="button"]` divs; both carry `aria-label="{title}: {value}"`.
   */
  kpiCard(title: KpiTitle | string): Locator {
    return this.locator(
      `a.kpi-card[aria-label^="${title}:"], [role="button"][aria-label^="${title}:"]`,
    );
  }

  kpiCardValue(title: KpiTitle | string): Locator {
    return this.kpiCard(title).locator(".kpi-card__value");
  }

  kpiCardTitle(title: KpiTitle | string): Locator {
    return this.kpiCard(title).locator(".kpi-card__title");
  }

  section(title: string | RegExp): Locator {
    return this.locator(".section").filter({
      has: this.heading(2, title),
    });
  }

  get agentStateDistributionSection(): Locator {
    return this.section(/Agent State Distribution/i);
  }

  get alertDistributionSection(): Locator {
    return this.section(/Alert Distribution/i);
  }

  /** FR-085: severity / type / state dimension toggle. */
  get alertDimensionToggle(): Locator {
    return this.getByRole("group", { name: "Alert chart dimension" });
  }

  dimensionButton(dimension: "severity" | "type" | "state"): Locator {
    return this.alertDimensionToggle.getByRole("button", { name: dimension, exact: true });
  }

  async goto(): Promise<void> {
    await this.navigateTo("/");
  }
}
