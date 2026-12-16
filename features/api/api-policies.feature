@api @FR-033 @FR-035 @FR-037 @FR-039
Feature: Policy API Endpoint Validation
  As a test engineer
  I want to validate the policy API responses
  So that unified policy management contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Policy list returns mock policies
    When the client sends GET "/api/policies"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST be a non-empty array

  Scenario: Policy list carries the kind discriminator
    When the client sends GET "/api/policies"
    Then the response status MUST be 200
    And the response data "[0]" MUST contain "kind"
    And the response data "[0]" MUST contain "name"
    And the response data "[0]" MUST contain "version"
    And the response data "[0]" MUST contain "checksum"

  Scenario: Policy detail is retrievable
    When the client sends GET "/api/policies"
    Then the response status MUST be 200
    And the client stores the response data "[0].id" as "policyId"
    When the client sends GET "/api/policies/{policyId}"
    Then the response status MUST be 200
    And the response data MUST contain "name"
    And the response data MUST contain "kind"

  Scenario: Assignment matrix is exposed
    When the client sends GET "/api/policies/assignment-matrix"
    Then the response status MUST be 200
