@FR-024 @FR-025 @attestations
Feature: Attestation Analytics overview
  As a security operator
  I want attestation volume, failure and latency analytics
  So that I can assess the fleet's attestation health

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Attestation KPIs are displayed
    Given the user is on the "Attestations"
    Then the attestation KPI "Successful" MUST be visible
    And the attestation KPI "Failed" MUST be visible
    And the attestation KPI "Timed Out" MUST be visible
    And the attestation KPI "Success Rate" MUST be visible

  Scenario: Failure categorization section is displayed
    Given the user is on the "Attestations"
    Then the failure categorization section MUST be visible

  Scenario: Hourly volume section is displayed
    Given the user is on the "Attestations"
    Then the hourly volume section MUST be visible

  Scenario: Correlated incidents section is displayed
    Given the user is on the "Attestations"
    Then the correlated incidents section MUST be visible
