@FR-072 @FR-073 @FR-074 @FR-102 @settings
Feature: Runtime connection configuration
  As a security administrator
  I want to configure Keylime URLs, mTLS certificates and the environment mode
  So that the webtool adapts to the deployment topology

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Settings offers the Keylime connection section
    Given the user is on the "Settings"
    Then the "Keylime Connection" settings section MUST be visible
    Then the Verifier URL input MUST be visible
    And the Registrar URL input MUST be visible
    And the Backend URL input MUST be visible

  Scenario: The environment segmented control offers Mock, Production and Direct
    Given the user is on the "Settings"
    Then the environment segmented control MUST offer "Mock"
    And the environment segmented control MUST offer "Production"
    And the environment segmented control MUST offer "Direct"

  Scenario: Apply Changes stays disabled until the form is dirty
    Given the user is on the "Settings"
    Then the Apply Changes button MUST be disabled

  Scenario: The certificate settings section exposes mTLS inputs
    Given the user is on the "Settings"
    And the user opens the "Keylime Certificates" settings section
    Then the certificate configuration inputs MUST be visible

  Scenario: Visualization preferences are configurable
    Given the user is on the "Settings"
    And the user opens the "Visualization" settings section
    Then the visualization preferences MUST be visible
