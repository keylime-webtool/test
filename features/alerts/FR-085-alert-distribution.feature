@FR-085 @alerts @dashboard
Feature: Alert distribution visualizations
  As a security operator
  I want distribution charts by severity, type and state
  So that I can understand the alert landscape at a glance

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Alert Center renders the distribution pie charts
    Given the user is on the "Alerts"
    Then the alert distribution chart "Severity" MUST be visible
    And the alert distribution chart "Type" MUST be visible
    And the alert distribution chart "State" MUST be visible

  Scenario: Dashboard alert chart offers severity, type and state dimensions
    Given the user is on the "Dashboard"
    Then the alert chart MUST offer the "severity" dimension
    And the alert chart MUST offer the "type" dimension
    And the alert chart MUST offer the "state" dimension
