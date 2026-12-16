@FR-004 @agents @search
Feature: Global agent search
  As a security operator
  I want to search agents by UUID, IP or hostname
  So that I can locate any agent quickly

  Background:
    Given the user is authenticated as "operator"
    And the backend is running with Mockoon mocks

  Scenario: Search box is available in the topbar
    Given the user is on the "Dashboard"
    When the user searches from the topbar for "d432fbb3"
    Then the browser MUST navigate to "/agents"

  Scenario: Agent list search narrows results by UUID
    Given the user is on the "Agents"
    When the user searches for agent "d432fbb3"
    Then the agent list MUST display at least 1 agents

  Scenario: Agent list search yields no rows for unknown terms
    Given the user is on the "Agents"
    When the user searches for agent "no-such-agent-anywhere"
    Then the agent list MUST display exactly 0 agents
