@FR-012 @agents
Feature: Agent Fleet List View
  As a security operator
  I want to see all monitored agents in a tabular list
  So that I can quickly assess the fleet status

  FR-012: The dashboard SHALL display a paginated list of all monitored
  agents with columns: Agent ID, IP:Port, Mode, State, Last Attestation,
  Failures.

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  @api
  Scenario: API returns paginated agent list
    When the client sends GET "/api/agents"
    Then the response status MUST be 200
    And the response MUST match the standard envelope
    And the response data MUST match the standard pagination envelope
    And the response data "items" MUST have at least 1 entry
    And the response data "items[0]" MUST contain "id"
    And the response data "items[0]" MUST contain "ip"
    And the response data "items[0]" MUST contain "port"
    And the response data "items[0]" MUST contain "state"
    And the response data "items[0]" MUST contain "attestation_mode"
    And the response data "items[0]" MUST contain "failure_count"

  @api
  Scenario: API pagination limits the page size
    When the client sends GET "/api/agents?page=1&page_size=2"
    Then the response status MUST be 200
    And the response data "items" MUST have at most 2 entries
    And the response data "page_size" MUST be "2"

  Scenario: Agent list displays table with required columns
    Given the user is on the "Agents"
    Then the agent list table MUST be visible
    And the agent list table MUST have column "Agent ID"
    And the agent list table MUST have column "IP:Port"
    And the agent list table MUST have column "Mode"
    And the agent list table MUST have column "State"
    And the agent list table MUST have column "Last Attestation"
    And the agent list table MUST have column "Failures"

  Scenario: Agent list displays mock agents
    Given the user is on the "Agents"
    Then the agent list MUST display at least 1 agents
    And the agent row for "d432fbb3-d2f1-4a97-9ef7-75bd81c00000" MUST show state "Get Quote"

  @standalone
  Scenario: Agent list provides search functionality
    Given the user is on the "Agents"
    When the user searches for agent "d432fbb3"
    Then the agent list MUST display at least 1 agents

  @standalone
  Scenario: Clicking an agent ID navigates to agent detail
    Given the user is on the "Agents"
    When the user clicks on agent "d432fbb3"
    Then the browser MUST navigate to "/agents/d432fbb3"

  @standalone
  Scenario: Agent state distribution section is available
    Given the user is on the "Agents"
    Then the agent state distribution section MUST be visible
