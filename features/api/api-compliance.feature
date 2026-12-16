@api @FR-059 @FR-060
Feature: Compliance API Validation
  As a test engineer
  I want to validate the compliance reporting API
  So that framework mapping contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Framework catalog is exposed
    When the client sends GET "/api/compliance/frameworks"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST be a non-empty array

  Scenario: Framework catalog includes NIST SP 800-155
    When the client sends GET "/api/compliance/frameworks"
    Then the response body MUST contain text "nist-sp-800-155"

  Scenario: Framework report is retrievable
    When the client sends GET "/api/compliance/reports/nist-sp-800-155"
    Then the response status MUST be 200
