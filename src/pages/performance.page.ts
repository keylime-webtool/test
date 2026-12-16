import type { Locator } from "playwright";
import { BasePage } from "./base.page.js";
import { CustomWorld } from "../support/world.js";

export class PerformancePage extends BasePage {
  constructor(world: CustomWorld) {
    super(world);
  }

  get pageTitle(): Locator {
    return this.heading(1, /System Performance/i);
  }

  kpiCard(title: string): Locator {
    return this.locator(".kpi-card").filter({ hasText: title });
  }

  // Performance page sections are bare h2 headings (no .section wrapper).
  get registrarMetricsSection(): Locator {
    return this.heading(2, /Registrar Metrics/i);
  }

  get verifierClusterSection(): Locator {
    return this.heading(2, /Verifier Cluster Metrics/i);
  }

  get databasePoolSection(): Locator {
    return this.heading(2, /Database Pool Status/i);
  }

  get circuitBreakerSection(): Locator {
    return this.heading(2, /Circuit Breaker Status/i);
  }

  async goto(): Promise<void> {
    await this.navigateTo("/performance");
  }
}
