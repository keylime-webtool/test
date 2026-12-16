@api @FR-063 @NFR-006
Feature: Prometheus Metrics Endpoint Validation
  As a test engineer
  I want to validate the Prometheus scrape endpoint
  So that SIEM integration (FR-063) is verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: /metrics is served without authentication
    When the client sends GET "/metrics"
    Then the response status MUST be 200
    And the response body MUST not be empty

  Scenario: /metrics exposes fleet and attestation gauges
    When the client sends GET "/metrics"
    Then the response status MUST be 200
    And the response body MUST contain text "attestation"
    And the response body MUST contain text "alert"
