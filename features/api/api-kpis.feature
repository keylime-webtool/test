@api @FR-001
Feature: KPI API Endpoint Validation
  As a test engineer
  I want to validate the KPI API responses
  So that the backend contract is verified independently of the UI

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: KPI endpoint returns correct envelope
    When the client sends GET "/api/kpis"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response MUST contain a "data" object
    And the response MUST contain a "timestamp" string
    And the response MUST contain a "request_id" string

  Scenario: KPI data includes required fleet fields
    When the client sends GET "/api/kpis"
    Then the response data MUST contain "total_active_agents"
    And the response data MUST contain "failed_agents"
    And the response data MUST contain "attestation_success_rate"
    And the response data MUST contain "average_attestation_latency_ms"
    And the response data MUST contain "certificate_expiry_warnings"
    And the response data MUST contain "active_ima_policies"
    And the response data MUST contain "revocation_events_24h"
    And the response data MUST contain "registration_count"

  Scenario: KPI counts reflect the mock fleet
    When the client sends GET "/api/kpis"
    Then the response data "total_active_agents" MUST be at least 1
    And the response data "failed_agents" MUST be at least 1

  Scenario: Agent list endpoint returns paginated response
    When the client sends GET "/api/agents"
    Then the response status MUST be 200
    And the response data MUST contain "items" as an array
    And the response data MUST contain "total_items"
    And the response data MUST contain "page"
    And the response data MUST contain "page_size"
