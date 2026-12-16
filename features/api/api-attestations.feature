@api @FR-024 @FR-025 @FR-029 @FR-030 @FR-054 @FR-055
Feature: Attestation Analytics API Validation
  As a test engineer
  I want to validate the attestation analytics API
  So that analytics contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Attestation summary returns analytics fields
    When the client sends GET "/api/attestations/summary"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST contain "total_successful"
    And the response data MUST contain "total_failed"
    And the response data MUST contain "total_timed_out"
    And the response data MUST contain "average_latency_ms"
    And the response data MUST contain "success_rate"

  Scenario: Attestation summary honours the time range
    When the client sends GET "/api/attestations/summary?range=24h"
    Then the response status MUST be 200
    And the response data MUST contain "success_rate"

  Scenario: Attestation timeline returns hourly buckets
    When the client sends GET "/api/attestations/timeline?range=24h"
    Then the response status MUST be 200
    And the response data MUST be a non-empty array

  Scenario: Failure categorization data is available
    When the client sends GET "/api/attestations/failures"
    Then the response status MUST be 200

  Scenario: Push-mode analytics are exposed
    When the client sends GET "/api/attestations/push-mode"
    Then the response status MUST be 200

  Scenario: Pull-mode analytics are exposed
    When the client sends GET "/api/attestations/pull-mode"
    Then the response status MUST be 200

  Scenario: Agent state machine counters are exposed
    When the client sends GET "/api/attestations/state-machine"
    Then the response status MUST be 200

  Scenario: Verification pipeline stages are exposed per agent
    When the client sends GET "/api/attestations/pipeline/d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the response status MUST be 200
    And the response data MUST be a non-empty array

  Scenario: Pipeline requires a valid agent UUID
    When the client sends GET "/api/attestations/pipeline/not-a-uuid"
    Then the response status MUST be 400
