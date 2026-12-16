@api @FR-047 @FR-048 @FR-049 @FR-085
Feature: Alert API Endpoint Validation
  As a test engineer
  I want to validate the alert API responses and lifecycle
  So that alert management contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Alert list returns valid response
    When the client sends GET "/api/alerts"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST match the standard pagination envelope
    And the response data "items" MUST have at least 1 entry

  Scenario: Alert summary returns severity counts
    When the client sends GET "/api/alerts/summary"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST contain "critical"
    And the response data MUST contain "warnings"
    And the response data MUST contain "info"
    And the response data MUST contain "active_alerts"

  Scenario: Alert severity filter narrows results
    When the client sends GET "/api/alerts?severity=critical"
    Then the response status MUST be 200
    And the response data "items[0].severity" MUST be "critical"

  Scenario: Alert state filter narrows results
    When the client sends GET "/api/alerts?state=new"
    Then the response status MUST be 200
    And the response data "items[0].state" MUST be "new"

  Scenario: Alert detail is retrievable
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000001"
    Then the response status MUST be 200
    And the response data MUST contain "state"
    And the response data MUST contain "severity"

  Scenario: Lifecycle: acknowledge transitions a new alert
    When the client sends POST "/api/alerts/a0000001-0000-4000-8000-000000000001/acknowledge" authenticated as "operator"
    Then the response status MUST be 200
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000001"
    Then the response data "state" MUST be "acknowledged"

  Scenario: Lifecycle: investigate moves an acknowledged alert forward
    When the client sends POST "/api/alerts/a0000001-0000-4000-8000-000000000002/investigate" authenticated as "operator" with JSON body:
      """json
      {"assigned_to": "security-team@example.com"}
      """
    Then the response status MUST be 200
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000002"
    Then the response data "state" MUST be "under_investigation"

  Scenario: Lifecycle: resolve closes an investigated alert
    When the client sends POST "/api/alerts/a0000001-0000-4000-8000-000000000002/resolve" authenticated as "operator" with JSON body:
      """json
      {"resolution": "Root cause addressed by e2e run"}
      """
    Then the response status MUST be 200
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000002"
    Then the response data "state" MUST be "resolved"

  Scenario: Lifecycle: dismiss removes an alert from the active queue
    When the client sends POST "/api/alerts/a0000001-0000-4000-8000-000000000003/dismiss" authenticated as "operator"
    Then the response status MUST be 200
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000003"
    Then the response data "state" MUST be "dismissed"

  Scenario: Lifecycle: escalate increments the escalation counter
    When the client sends POST "/api/alerts/a0000001-0000-4000-8000-000000000005/escalate" authenticated as "operator"
    Then the response status MUST be 200
    When the client sends GET "/api/alerts/a0000001-0000-4000-8000-000000000005"
    Then the response data "escalation_count" MUST be at least 1
