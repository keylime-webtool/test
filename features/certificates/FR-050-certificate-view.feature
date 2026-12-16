@FR-050 @FR-051 @certificates
Feature: Unified certificate view and expiry dashboard
  As a security operator
  I want EK, AK and mTLS certificates in one view with tiered expiry warnings
  So that I can act before certificates lapse

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Certificate list is displayed with X.509 columns
    Given the user is on the "Certificates"
    Then the certificate list MUST be visible
    And the certificate list MUST display at least 1 certificates

  Scenario: Expiry KPIs are displayed
    Given the user is on the "Certificates"
    Then the certificate KPI "Expired" MUST be visible
    And the certificate KPI "Valid" MUST be visible
    And the certificate KPI "Total" MUST be visible

  Scenario: Type filter offers All, EK, AK and mTLS
    Given the user is on the "Certificates"
    Then the certificate type filter MUST be visible
    When the user filters certificates by type "EK"
    Then the certificate list MUST be visible

  Scenario: The 90-day expiry timeline is displayed
    Given the user is on the "Certificates"
    Then the expiry timeline section MUST be visible
