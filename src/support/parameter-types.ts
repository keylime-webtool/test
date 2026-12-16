import { defineParameterType } from "@cucumber/cucumber";
import { PAGE_ROUTES, ROLES } from "../config/constants.js";

// NOTE: do not add a `{role}` parameter type. Custom parameter types
// cannot consume surrounding quotes, so `authenticated as {role}` never
// matches `authenticated as "operator"` (the expression is anchored).
// Step patterns use {string} for roles and validate the value in code
// (see assertRole in src/steps/api/api.steps.ts).

defineParameterType({
  name: "page",
  regexp: new RegExp(Object.keys(PAGE_ROUTES).join("|")),
  transformer(pageName: string) {
    const route = PAGE_ROUTES[pageName];
    if (!route) throw new Error(`Unknown page: ${pageName}`);
    return { name: pageName, route };
  },
});

defineParameterType({
  name: "httpMethod",
  regexp: /GET|POST|PUT|DELETE|PATCH/,
  transformer(method: string) {
    return method;
  },
});

// Referenced by lint-time consumers to keep the role vocabulary in sync.
export const KNOWN_ROLES: readonly string[] = Object.values(ROLES);
