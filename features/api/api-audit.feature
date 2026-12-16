@api @FR-042 @FR-061 @SR-015 @SR-026
Feature: Audit Log API Validation
  As a test engineer
  I want to validate the audit log API
  So that tamper-evident logging contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Audit log returns paginated entries
    When the client sends GET "/api/audit-log"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST match the standard pagination envelope
    And the response data "items" MUST have at least 1 entry

  Scenario: Audit entries carry the hash chain fields
    When the client sends GET "/api/audit-log"
    Then the response data "items[0]" MUST contain "timestamp"
    And the response data "items[0]" MUST contain "severity"
    And the response data "items[0]" MUST contain "action"
    And the response data "items[0]" MUST contain "actor"
    And the response data "items[0]" MUST contain "result"
    And the response data "items[0]" MUST contain "previous_hash"
    And the response data "items[0]" MUST contain "entry_hash"

  Scenario: Hash chain verification reports integrity
    When the client sends GET "/api/audit-log/verify"
    Then the response status MUST be 200
    And the response data MUST contain "verified"
    And the response data "verified" MUST be "true"

  Scenario: CSV export streams a text/csv attachment
    When the client sends GET "/api/audit-log/export?format=csv" authenticated as "operator"
    Then the response status MUST be 200
    And the response content type MUST include "text/csv"
    And the response body MUST not be empty

  Scenario: JSON export streams structured entries
    When the client sends GET "/api/audit-log/export?format=json" authenticated as "operator"
    Then the response status MUST be 200
    And the response content type MUST include "json"
    And the response body MUST not be empty
