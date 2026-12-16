@SR-001 @auth
Feature: OIDC sign-in entry point
  As a security administrator
  I want OIDC/SAML-based sign-in with an anonymous viewer fallback
  So that privileged operations require identity while reads stay open

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: The login page offers OIDC/SAML sign-in
    Given the user is on the login page
    Then the OIDC sign-in button MUST be visible
    And the back-to-dashboard link MUST be visible

  Scenario: Unavailable authentication surfaces an error
    Given the user is on the login page
    When the user clicks the OIDC sign-in button
    Then the authentication unavailability message MUST be displayed
