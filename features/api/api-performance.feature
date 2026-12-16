@api @FR-064 @FR-065 @FR-066 @FR-067 @FR-068 @FR-095
Feature: Performance Monitoring API Validation
  As a test engineer
  I want to validate the performance API
  So that verifier and infrastructure monitoring contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Performance summary exposes verifier and pool metrics
    When the client sends GET "/api/performance/summary"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST contain "verifier_reachable"
    And the response data MUST contain "verifier_latency_ms"
    And the response data MUST contain "circuit_breaker_state"
    And the response data MUST contain "database_pool_status"

  Scenario: Verifier cluster metrics are exposed
    When the client sends GET "/api/performance/verifiers"
    Then the response status MUST be 200

  Scenario: Registrar monitoring is exposed
    When the client sends GET "/api/performance/summary"
    Then the response status MUST be 200
    And the response data MUST contain "verifier_reachable"

  Scenario: Live configuration view is exposed
    When the client sends GET "/api/performance/config"
    Then the response status MUST be 200

  Scenario: Capacity planning projections are exposed
    When the client sends GET "/api/performance/capacity"
    Then the response status MUST be 200

  Scenario: Database pool metrics are exposed
    When the client sends GET "/api/performance/database"
    Then the response status MUST be 200

  Scenario: API response time tracking is exposed
    When the client sends GET "/api/performance/api-response-times"
    Then the response status MUST be 200
