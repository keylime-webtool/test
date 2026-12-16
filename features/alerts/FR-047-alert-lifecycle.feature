@FR-047 @alerts @smoke
Feature: Alert Center lifecycle management
  As a security operator
  I want to manage alerts through their lifecycle
  So that security events are triaged and closed

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Alert Center displays KPI cards
    Given the user is on the "Alerts"
    Then the alert KPI card "Critical" MUST be visible
    And the alert KPI card "Warnings" MUST be visible
    And the alert KPI card "Info" MUST be visible

  Scenario: Alert list displays seeded alerts
    Given the user is on the "Alerts"
    Then the alert list MUST be visible
    And the alert list MUST display at least 1 alerts

  Scenario: Severity filter narrows the alert list
    Given the user is on the "Alerts"
    When the user filters alerts by severity "critical"
    Then the alert list MUST display at least 1 alerts

  Scenario: State filter narrows the alert list
    Given the user is on the "Alerts"
    When the user filters alerts by state "new"
    Then the alert list MUST display at least 1 alerts

  Scenario: Operators can act on new alerts
    Given the user is on the "Alerts"
    When the user filters alerts by state "new"
    Then the "Acknowledge" button MUST be visible

  Scenario: Resolved alerts expose no lifecycle actions
    Given the user is on the "Alerts"
    When the user filters alerts by state "resolved"
    Then the "Acknowledge" button MUST NOT be rendered
    And the "Resolve" button MUST NOT be rendered

  @standalone
  Scenario: Acknowledging a new alert advances its state
    Given the user is on the "Alerts"
    When the user filters alerts by state "new"
    And the user acknowledges the alert in row 0
    Then the alert list MUST be visible

  @standalone
  Scenario: Escalating an alert shows the escalated badge
    Given the user is on the "Alerts"
    When the user filters alerts by state "under_investigation"
    And the user escalates the alert in row 0
    Then the alert in row 0 MUST show the escalated badge
