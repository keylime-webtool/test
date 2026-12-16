@FR-088 @FR-092 @SR-030 @cockpit
Feature: Cockpit plugin registration and PAM authentication
  As a system administrator
  I want the Keylime plugin registered in Cockpit with PAM authentication
  So that OS users can monitor attestation from Cockpit

  These scenarios require a running Cockpit server on :9090 with the
  plugin installed (see README "Cockpit profile"), including the PAM
  test users (testviewer/testoperator/testadmin).

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: The Cockpit login page shows the PAM form
    Given the Cockpit login page is displayed
    Then the Cockpit PAM login form MUST be visible

  Scenario: The plugin loads inside Cockpit after PAM login
    Given the user is authenticated as "operator"
    And the Cockpit plugin is loaded
    Then the Cockpit plugin MUST be displayed in the iframe
    And the plugin MUST display the sidebar navigation

  Scenario: The plugin sidebar registers the core modules
    Given the user is authenticated as "operator"
    And the Cockpit plugin is loaded
    Then the Cockpit sidebar MUST show "Agents"
    And the Cockpit sidebar MUST show "Alerts"
    And the Cockpit sidebar MUST show "Settings"

  Scenario: Hash-based routing reaches the Agents page
    Given the user is authenticated as "operator"
    And the Cockpit plugin is loaded
    When the user navigates the Cockpit plugin to "Agents"
    Then the agent list table MUST be visible
