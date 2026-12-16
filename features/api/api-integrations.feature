@api @FR-057 @FR-058 @FR-062 @FR-063
Feature: Integrations and SIEM API Validation
  As a test engineer
  I want to validate the integrations API
  So that backend connectivity monitoring contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Integration status reports service health
    When the client sends GET "/api/integrations/status"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST be a non-empty array
    And the response data "[0]" MUST contain "name"
    And the response data "[0]" MUST contain "endpoint"
    And the response data "[0]" MUST contain "status"

  Scenario: Durable attestation backends are exposed
    When the client sends GET "/api/integrations/durable"
    Then the response status MUST be 200

  Scenario: Revocation notification channels are exposed
    When the client sends GET "/api/integrations/revocation-channels"
    Then the response status MUST be 200

  Scenario: SIEM integration status is exposed
    When the client sends GET "/api/integrations/siem"
    Then the response status MUST be 200

  Scenario: Prometheus /metrics endpoint is served without authentication
    When the client sends GET "/metrics"
    Then the response status MUST be 200
    And the response body MUST not be empty
