@SR-003 @alerts @rbac
Feature: RBAC gating of alert lifecycle actions
  As a security administrator
  I want role-denied controls to be absent from the UI
  So that viewers cannot mutate alert state (SR-003)

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Anonymous users get read-only alert views
    Given the user is anonymous
    And the user is on the "Alerts"
    Then the alert list MUST be visible
    And the alert actions column MUST NOT be rendered

  Scenario: Viewers cannot see alert lifecycle actions
    Given the user is authenticated as "viewer"
    And the user is on the "Alerts"
    Then the alert actions column MUST NOT be rendered

  Scenario: Operators can see alert lifecycle actions
    Given the user is authenticated as "operator"
    And the user is on the "Alerts"
    Then the alert actions column MUST be visible
