@api @SR-003 @SR-021
Feature: RBAC API Enforcement
  As a test engineer
  I want to validate the three-tier RBAC matrix
  So that role-based access control is enforced server-side

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Anonymous users get read-only viewer access
    When the client sends GET "/api/kpis"
    Then the response status MUST be 200
    When the client sends GET "/api/policies"
    Then the response status MUST be 200

  Scenario: Anonymous users cannot mutate
    When the client sends POST "/api/agents/bulk" with JSON body:
      """json
      {"agent_ids": ["d432fbb3-d2f1-4a97-9ef7-75bd81c00000"], "action": "reactivate"}
      """
    Then the response status MUST be 401

  Scenario: Viewers cannot perform write operations
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate" authenticated as "viewer"
    Then the response status MUST be 403

  Scenario: Operators can perform write operations
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate" authenticated as "operator"
    Then the response status MUST be 200

  Scenario: Viewers cannot access admin-only raw agent data
    When the client sends GET "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/raw" authenticated as "viewer"
    Then the response status MUST be 403

  Scenario: Admins can access raw agent data
    When the client sends GET "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/raw" authenticated as "admin"
    Then the response status MUST be 200

  Scenario: Viewers cannot export the audit log
    When the client sends GET "/api/audit-log/export?format=csv" authenticated as "viewer"
    Then the response status MUST be 403

  Scenario: Operators can export the audit log
    When the client sends GET "/api/audit-log/export?format=csv" authenticated as "operator"
    Then the response status MUST be 200

  Scenario: Agent actions require at least operator role
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate" authenticated as "viewer"
    Then the response status MUST be 403
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate" authenticated as "operator"
    Then the response status MUST be 200

  Scenario: Denied write attempts are audit-logged
    When the client sends POST "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000/actions/reactivate" authenticated as "viewer"
    Then the response status MUST be 403
    When the client sends GET "/api/audit-log?action=access_denied"
    Then the response status MUST be 200
    And the response data "items" MUST have at least 1 entry
