/**
 * cucumber-js marks a scenario (and its remaining steps) as SKIPPED when
 * a step returns the literal string "skipped". Used to skip
 * simulation-dependent scenarios when Direct Mode runs against real
 * Keylime services configured via DIRECT_VERIFIER_URL/DIRECT_REGISTRAR_URL.
 */
export const SKIPPED = "skipped" as unknown as void;
