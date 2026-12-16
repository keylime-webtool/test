@FR-003 @FR-005 @FR-008 @FR-076 @navigation @smoke
Feature: Sidebar navigation and topbar controls
  As a security operator
  I want sidebar navigation plus time range, theme and search controls
  So that I can move between modules and adjust the view

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: The sidebar exposes every core module
    Given the user is on the "Dashboard"
    Then the sidebar MUST contain a link to "Dashboard"
    And the sidebar MUST contain a link to "Agents"
    And the sidebar MUST contain a link to "Attestations"
    And the sidebar MUST contain a link to "Policies"
    And the sidebar MUST contain a link to "Certificates"
    And the sidebar MUST contain a link to "Alerts"
    And the sidebar MUST contain a link to "Performance"
    And the sidebar MUST contain a link to "Audit Log"
    And the sidebar MUST contain a link to "Integrations"
    And the sidebar MUST contain a link to "Settings"

  Scenario: Sidebar navigation updates the active link
    Given the user is on the "Dashboard"
    When the user navigates via the sidebar to "Agents"
    Then the browser MUST navigate to "/agents"
    And the "Agents" sidebar link MUST be active

  Scenario: The hamburger button collapses the sidebar
    Given the user is on the "Dashboard"
    Then the sidebar MUST be visible
    When the user toggles the sidebar
    Then the sidebar MUST be collapsed

  Scenario: The time range selector offers standard ranges
    Given the user is on the "Dashboard"
    Then the time range selector MUST be visible
    And the time range selector MUST offer "24h"
    And the time range selector MUST offer "7d"

  Scenario: The theme toggle is available
    Given the user is on the "Dashboard"
    Then the theme toggle MUST be visible
