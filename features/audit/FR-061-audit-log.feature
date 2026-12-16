@FR-042 @FR-061 @audit @smoke
Feature: Security audit event log
  As a compliance officer
  I want a tamper-evident audit log with export
  So that security events are traceable and reportable

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Audit log displays entries with standard columns
    Given the user is on the "Audit Log"
    Then the audit log MUST display entries
    And the audit table MUST have column "Timestamp"
    And the audit table MUST have column "Severity"
    And the audit table MUST have column "Action"
    And the audit table MUST have column "Actor"
    And the audit table MUST have column "Result"

  Scenario: Hash chain verification status is displayed
    Given the user is on the "Audit Log"
    Then the hash chain MUST be verified

  Scenario: Export buttons are available
    Given the user is on the "Audit Log"
    Then the audit export buttons MUST be visible
