@FR-064 @FR-095 @performance
Feature: System performance monitoring
  As a security operator
  I want verifier, registrar and database pool metrics
  So that I can spot degradation before it affects attestation

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Performance KPIs are displayed
    Given the user is on the "Performance"
    Then the performance KPI "Verifier Status" MUST be visible
    And the performance KPI "Registrar Status" MUST be visible
    And the performance KPI "Circuit Breaker" MUST be visible

  Scenario: Registrar metrics section is displayed
    Given the user is on the "Performance"
    Then the registrar metrics section MUST be visible

  Scenario: Database pool section is displayed
    Given the user is on the "Performance"
    Then the database pool section MUST be visible

  Scenario: Circuit breaker section is displayed
    Given the user is on the "Performance"
    Then the circuit breaker section MUST be visible
