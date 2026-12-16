@api @FR-072 @FR-073 @FR-075
Feature: Settings API Validation
  As a test engineer
  I want to validate the settings API
  So that runtime Keylime connection configuration is verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Keylime connection settings are readable
    When the client sends GET "/api/settings/keylime"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST contain "verifier_url"
    And the response data MUST contain "registrar_url"

  Scenario: Keylime connection settings are writable by operators
    When the client sends PUT "/api/settings/keylime" authenticated as "operator" with JSON body:
      """json
      {"verifier_url": "http://localhost:3000", "registrar_url": "http://localhost:3001"}
      """
    Then the response status MUST be 200
    When the client sends GET "/api/settings/keylime"
    And the response data "verifier_url" MUST be "http://localhost:3000"
    And the response data "registrar_url" MUST be "http://localhost:3001"

  Scenario: Keylime connection settings are read-only for viewers
    When the client sends PUT "/api/settings/keylime" authenticated as "viewer" with JSON body:
      """json
      {"verifier_url": "http://localhost:3000", "registrar_url": "http://localhost:3001"}
      """
    Then the response status MUST be 403

  Scenario: Certificate settings are readable
    When the client sends GET "/api/settings/certificates"
    Then the response status MUST be 200
