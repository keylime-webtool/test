@FR-057 @FR-086 @integrations
Feature: Backend connectivity status and topology view
  As a security operator
  I want service health cards and a topology view
  So that I can verify the monitoring stack is up

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Core services report their connection status
    Given the user is on the "Integrations"
    When the user switches to the "List" view
    Then the "Webtool Backend" section MUST be visible
    And the "Core Services" section MUST be visible

  Scenario: Integrations defaults to the Topology View
    Given the user is on the "Integrations"
    Then the Topology View MUST be selected

  Scenario: The List View is switchable
    Given the user is on the "Integrations"
    When the user switches to the "List" view
    Then the List View MUST be selected

  Scenario: SSH Connect is not offered for the mock environment
    Given the user is on the "Integrations"
    And the user switches to the "Topology" view
    Then the "SSH to Verifier" button MUST NOT be rendered
