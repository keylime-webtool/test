@api @FR-004 @FR-012 @FR-013 @FR-014 @FR-015
Feature: Agent API Endpoint Validation
  As a test engineer
  I want to validate the agent API responses
  So that agent data contracts are verified

  Background:
    Given the backend is running with Mockoon mocks

  Scenario: Agent list returns all mock agents
    When the client sends GET "/api/agents"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data "items" MUST have at least 1 entry

  Scenario: Agent list supports state filtering
    When the client sends GET "/api/agents?state=FAILED"
    Then the response status MUST be 200
    And the response data "items" MUST have at least 1 entry
    And the response data "items[0].state" MUST be "FAILED"

  Scenario: Agent list supports pagination
    When the client sends GET "/api/agents?page=1&page_size=25"
    Then the response status MUST be 200
    And the response data MUST match the standard pagination envelope

  Scenario: Agent detail returns valid agent
    When the client sends GET "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST contain "id"
    And the response data MUST contain "state"

  Scenario: Agent search by UUID
    When the client sends GET "/api/agents/search?q=d432fbb3"
    Then the response status MUST be 200
    And the response data MUST be a non-empty array

  Scenario: Agent search by IP fragment
    When the client sends GET "/api/agents/search?q=10.0.1.1"
    Then the response status MUST be 200
    And the response data MUST be a non-empty array

  Scenario: Agent search for unknown term returns an empty result
    When the client sends GET "/api/agents/search?q=no-such-agent-anywhere"
    Then the response status MUST be 200
    And the response body MUST contain text "[]"

  Scenario: Non-existent agent returns 404
    When the client sends GET "/api/agents/00000000-0000-0000-0000-000000000000"
    Then the response status MUST be 404

  Scenario: Malformed agent id returns 400
    When the client sends GET "/api/agents/not-a-uuid"
    Then the response status MUST be 400

  Scenario: Agent detail exposes deep-dive data
    When the client sends GET "/api/agents/d432fbb3-d2f1-4a97-9ef7-75bd81c00000"
    Then the response status MUST be 200
    And the client stores the response data "id" as "agentId"
    When the client sends GET "/api/agents/{agentId}/timeline"
    Then the response status MUST be 200
    When the client sends GET "/api/agents/{agentId}/ima-log"
    Then the response status MUST be 200
    When the client sends GET "/api/agents/{agentId}/boot-log"
    Then the response status MUST be 200
    When the client sends GET "/api/agents/{agentId}/certificates"
    Then the response status MUST be 200
