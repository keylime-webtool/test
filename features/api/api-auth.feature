@api @SR-001 @SR-010 @SR-011 @SR-029
Feature: Authentication and Session API Validation
  As a test engineer
  I want to validate the authentication contract
  So that session handling complies with the security requirements

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Login without a configured IdP returns 503
    When the client sends POST "/api/auth/login"
    Then the response status MUST be 503

  Scenario: Anonymous reads are allowed in anonymous-viewer mode
    When the client sends GET "/api/agents"
    Then the response status MUST be 200

  Scenario: Anonymous mutations are rejected
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate"
    Then the response status MUST be 401

  Scenario: Refresh without a token is rejected
    When the client sends POST "/api/auth/refresh"
    Then the response status MUST be 401

  Scenario: Refresh rotates the session and revokes the old token
    Given the client holds a session token as "operator"
    When the client refreshes the session token
    Then the previous session token MUST be rejected

  Scenario: Logout revokes the session
    Given the client holds a session token as "operator"
    When the client logs out the session
    Then the response status MUST be 200
    And the session token MUST be rejected

  Scenario: Logout is idempotent
    Given the client holds a session token as "operator"
    When the client logs out the session
    Then the response status MUST be 200
    When the client logs out the session
    Then the response status MUST be 200
