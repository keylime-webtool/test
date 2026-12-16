const profile = process.env.CUCUMBER_PROFILE || "standalone";

const featurePaths = {
  standalone: [
    "features/dashboard/**/*.feature",
    "features/agents/**/*.feature",
    "features/attestations/**/*.feature",
    "features/policies/**/*.feature",
    "features/certificates/**/*.feature",
    "features/alerts/**/*.feature",
    "features/performance/**/*.feature",
    "features/audit/**/*.feature",
    "features/integrations/**/*.feature",
    "features/settings/**/*.feature",
    "features/auth/**/*.feature",
    "features/notifications/**/*.feature",
    "features/navigation/**/*.feature",
  ],
  cockpit: [
    "features/cockpit/**/*.feature",
    "features/dashboard/**/*.feature",
    "features/agents/**/*.feature",
    "features/attestations/**/*.feature",
    "features/policies/**/*.feature",
    "features/certificates/**/*.feature",
    "features/alerts/**/*.feature",
    "features/performance/**/*.feature",
    "features/audit/**/*.feature",
    "features/integrations/**/*.feature",
    "features/settings/**/*.feature",
    "features/navigation/**/*.feature",
  ],
  api: ["features/api/**/*.feature"],
  direct: ["features/direct/**/*.feature"],
};

const tagFilters = {
  standalone: "not @cockpit and not @api and not @direct and not @wip",
  cockpit: "not @standalone and not @api and not @direct and not @wip",
  api: "@api and not @wip",
  direct: "@direct and not @wip",
};

const worldParams = {
  standalone: {
    deploymentMode: "standalone",
    baseUrl: "http://localhost:5173",
    apiBaseUrl: "http://localhost:8080",
  },
  cockpit: {
    deploymentMode: "cockpit",
    baseUrl: "http://localhost:9090",
    apiBaseUrl: "http://localhost:8080",
  },
  api: {
    deploymentMode: "api-only",
    baseUrl: "http://localhost:8080",
    apiBaseUrl: "http://localhost:8080",
  },
  direct: {
    deploymentMode: "direct",
    baseUrl: "http://localhost:5173",
    apiBaseUrl: "http://localhost:8080",
    // Opt-in: point Direct Mode at real Keylime services. When both are
    // set the Verifier/Registrar are NOT intercepted by Playwright; when
    // unset (default) the Keylime APIs are simulated via route
    // interception with the Mockoon-shaped fleet.
    directVerifierUrl: process.env.DIRECT_VERIFIER_URL || "http://localhost:3000",
    directRegistrarUrl: process.env.DIRECT_REGISTRAR_URL || "http://localhost:3001",
  },
};

export default {
  import: ["src/support/*.ts", "src/steps/**/*.ts"],
  paths: featurePaths[profile] || featurePaths.standalone,
  tags: tagFilters[profile] || tagFilters.standalone,
  format: [
    "progress-bar",
    "json:reports/cucumber-report.json",
    "html:reports/cucumber-report.html",
  ],
  formatOptions: {
    snippetInterface: "async-await",
  },
  worldParameters: worldParams[profile] || worldParams.standalone,
};
